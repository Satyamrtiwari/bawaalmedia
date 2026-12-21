from collections import Counter
import csv
from datetime import date, datetime, time, timedelta, timezone
import io

from sqlalchemy import and_, delete, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import ASSIGNABLE_TEAM_MEMBERS, LEAD_STATUSES
from app.core.security import ensure_utc
from app.models.lead import AuditLog, Lead, LeadNote, User
from app.schemas.admin import (
    AdminDashboardStats,
    AdminLeadPatch,
    DailyLeadCountItem,
    ServiceCountItem,
)


def _apply_filters(
    stmt,
    *,
    q: str | None = None,
    status: str | None = None,
    service: str | None = None,
    assigned_to: str | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    show_archived: bool = False,
):
    conditions = []
    if not show_archived:
        conditions.append(Lead.is_archived.is_(False))
    if status:
        conditions.append(Lead.status == status)
    if assigned_to:
        if assigned_to == "__unassigned__":
            conditions.append(Lead.assigned_to.is_(None))
        else:
            conditions.append(Lead.assigned_to == assigned_to)
    if date_from:
        start_dt = datetime.combine(date_from, time.min, tzinfo=timezone.utc)
        conditions.append(Lead.created_at >= start_dt)
    if date_to:
        end_dt = datetime.combine(date_to, time.max, tzinfo=timezone.utc)
        conditions.append(Lead.created_at <= end_dt)
    if q and q.strip():
        like_term = f"%{q.strip()}%"
        conditions.append(
            or_(
                Lead.name.ilike(like_term),
                Lead.email.ilike(like_term),
                Lead.company.ilike(like_term),
                Lead.message.ilike(like_term),
            )
        )
    if conditions:
        stmt = stmt.where(and_(*conditions))
    return stmt


async def compute_dashboard_stats(db: AsyncSession) -> AdminDashboardStats:
    """Compute summary stats, most-requested services, and 30-day counts."""
    all_rows = (
        await db.execute(
            select(
                Lead.status,
                Lead.is_read,
                Lead.is_archived,
                Lead.services,
                Lead.created_at,
            )
        )
    ).all()

    now = datetime.now(timezone.utc)
    today_date = now.date()
    week_start = today_date - timedelta(days=6)
    thirty_days_start = today_date - timedelta(days=29)

    total = 0
    unread = 0
    new_today = 0
    new_this_week = 0
    archived = 0
    by_status: dict[str, int] = {s: 0 for s in LEAD_STATUSES}
    service_counter: Counter[str] = Counter()
    daily_counter: dict[str, int] = {
        (thirty_days_start + timedelta(days=offset)).isoformat(): 0
        for offset in range(30)
    }

    for row_status, is_read, is_archived, services, created_at in all_rows:
        if is_archived:
            archived += 1
            continue
        total += 1
        if not is_read:
            unread += 1
        if row_status in by_status:
            by_status[row_status] += 1
        if isinstance(services, list):
            for srv in services:
                service_counter[str(srv)] += 1
        if created_at is not None:
            lead_date = ensure_utc(created_at).date()
            if lead_date == today_date:
                new_today += 1
            if lead_date >= week_start:
                new_this_week += 1
            iso = lead_date.isoformat()
            if iso in daily_counter:
                daily_counter[iso] += 1

    top_services = [
        ServiceCountItem(service=name, count=count)
        for name, count in service_counter.most_common(8)
    ]
    last_30_days = [
        DailyLeadCountItem(date=day, count=count)
        for day, count in daily_counter.items()
    ]

    return AdminDashboardStats(
        total=total,
        unread=unread,
        new_today=new_today,
        new_this_week=new_this_week,
        archived=archived,
        by_status=by_status,
        top_services=top_services,
        last_30_days=last_30_days,
        assignable_members=list(ASSIGNABLE_TEAM_MEMBERS),
    )


async def list_admin_leads(
    db: AsyncSession,
    *,
    page: int = 1,
    page_size: int = 20,
    q: str | None = None,
    status: str | None = None,
    service: str | None = None,
    assigned_to: str | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    show_archived: bool = False,
) -> tuple[list[Lead], int]:
    """Return filtered leads ordered newest-first (service filtered in Python for SQLite/PG parity)."""
    stmt = select(Lead).order_by(Lead.created_at.desc(), Lead.id.desc())
    stmt = _apply_filters(
        stmt,
        q=q,
        status=status,
        service=service,
        assigned_to=assigned_to,
        date_from=date_from,
        date_to=date_to,
        show_archived=show_archived,
    )
    rows = list((await db.execute(stmt)).scalars().all())

    if service:
        rows = [
            row
            for row in rows
            if isinstance(row.services, list) and service in row.services
        ]

    total = len(rows)
    start = (page - 1) * page_size
    end = start + page_size
    return rows[start:end], total


async def get_lead_with_history(
    db: AsyncSession,
    lead_id: int,
) -> tuple[Lead | None, list[LeadNote], list[AuditLog]]:
    lead = (
        await db.execute(select(Lead).where(Lead.id == lead_id))
    ).scalar_one_or_none()
    if lead is None:
        return None, [], []

    notes = list(
        (
            await db.execute(
                select(LeadNote)
                .where(LeadNote.lead_id == lead_id)
                .order_by(LeadNote.created_at.asc(), LeadNote.id.asc())
            )
        )
        .scalars()
        .all()
    )
    activity = list(
        (
            await db.execute(
                select(AuditLog)
                .where(AuditLog.target_type == "lead", AuditLog.target_id == lead_id)
                .order_by(AuditLog.created_at.desc(), AuditLog.id.desc())
            )
        )
        .scalars()
        .all()
    )
    return lead, notes, activity


async def record_audit_event(
    db: AsyncSession,
    *,
    actor: User | None,
    action: str,
    target_type: str,
    target_id: int | None,
    detail: str | None = None,
) -> None:
    db.add(
        AuditLog(
            actor_user_id=actor.id if actor else None,
            actor_name=actor.name if actor else "System",
            action=action,
            target_type=target_type,
            target_id=target_id,
            detail=detail,
        )
    )


async def patch_admin_lead(
    db: AsyncSession,
    *,
    lead: Lead,
    patch: AdminLeadPatch,
    actor: User,
) -> Lead:
    now = datetime.now(timezone.utc)
    fields = patch.model_fields_set

    if "status" in fields and patch.status is not None and patch.status != lead.status:
        old_status = lead.status
        lead.status = patch.status
        await record_audit_event(
            db,
            actor=actor,
            action="status_changed",
            target_type="lead",
            target_id=lead.id,
            detail=f"{old_status} -> {patch.status}",
        )

    if "assigned_to" in fields and patch.assigned_to != lead.assigned_to:
        old_assignee = lead.assigned_to or "Unassigned"
        new_assignee = patch.assigned_to or "Unassigned"
        lead.assigned_to = patch.assigned_to
        await record_audit_event(
            db,
            actor=actor,
            action="assignee_changed",
            target_type="lead",
            target_id=lead.id,
            detail=f"{old_assignee} -> {new_assignee}",
        )

    if "is_read" in fields and patch.is_read is not None and patch.is_read != lead.is_read:
        lead.is_read = patch.is_read
        await record_audit_event(
            db,
            actor=actor,
            action="marked_read" if patch.is_read else "marked_unread",
            target_type="lead",
            target_id=lead.id,
            detail=None,
        )

    if (
        "is_archived" in fields
        and patch.is_archived is not None
        and patch.is_archived != lead.is_archived
    ):
        lead.is_archived = patch.is_archived
        lead.archived_at = now if patch.is_archived else None
        await record_audit_event(
            db,
            actor=actor,
            action="lead_archived" if patch.is_archived else "lead_restored",
            target_type="lead",
            target_id=lead.id,
            detail=None,
        )

    lead.updated_at = now
    await db.commit()
    await db.refresh(lead)
    return lead


async def add_lead_note(
    db: AsyncSession,
    *,
    lead: Lead,
    actor: User,
    body: str,
) -> LeadNote:
    note = LeadNote(
        lead_id=lead.id,
        author_user_id=actor.id,
        author_name=actor.name,
        body=body.strip(),
    )
    db.add(note)
    lead.updated_at = datetime.now(timezone.utc)
    await record_audit_event(
        db,
        actor=actor,
        action="note_added",
        target_type="lead",
        target_id=lead.id,
        detail=f"Added a note ({len(note.body)} chars)",
    )
    await db.commit()
    await db.refresh(note)
    return note


async def delete_lead_permanently(
    db: AsyncSession,
    *,
    lead: Lead,
    actor: User,
) -> None:
    lead_id = lead.id
    lead_email = lead.email
    await record_audit_event(
        db,
        actor=actor,
        action="lead_deleted",
        target_type="lead",
        target_id=lead_id,
        detail=f"Permanently deleted lead <{lead_email}>",
    )
    await db.execute(delete(Lead).where(Lead.id == lead_id))
    await db.commit()


def generate_leads_csv(leads: list[Lead]) -> str:
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(
        [
            "ID",
            "Created At",
            "Name",
            "Email",
            "Phone",
            "Company",
            "Services",
            "Status",
            "Assigned To",
            "Read",
            "Archived",
            "Message",
        ]
    )
    for lead in leads:
        writer.writerow(
            [
                lead.id,
                lead.created_at.isoformat() if lead.created_at else "",
                lead.name,
                lead.email,
                lead.phone or "",
                lead.company or "",
                ", ".join(lead.services) if isinstance(lead.services, list) else "",
                lead.status,
                lead.assigned_to or "",
                "yes" if lead.is_read else "no",
                "yes" if lead.is_archived else "no",
                lead.message,
            ]
        )
    return buffer.getvalue()
