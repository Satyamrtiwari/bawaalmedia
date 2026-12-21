from datetime import date
import math

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.constants import LeadStatus
from app.core.database import get_db
from app.core.errors import AppError
from app.core.security import require_admin, require_user, verify_csrf_origin
from app.models.lead import User
from app.schemas.admin import (
    AdminLeadDetail,
    AdminLeadListResponse,
    AdminLeadPatch,
    AdminLeadSummary,
    AuditLogRead,
    LeadNoteCreate,
    LeadNoteRead,
)
from app.services.admin_leads import (
    add_lead_note,
    compute_dashboard_stats,
    delete_lead_permanently,
    generate_leads_csv,
    get_lead_with_history,
    list_admin_leads,
    patch_admin_lead,
)

router = APIRouter(prefix="/api/v1/admin/leads", tags=["admin-leads"])


@router.get("", response_model=AdminLeadListResponse)
async def get_admin_leads(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    q: str | None = Query(default=None, max_length=120),
    status: LeadStatus | None = Query(default=None),
    service: str | None = Query(default=None, max_length=64),
    assigned_to: str | None = Query(default=None, max_length=120),
    date_from: date | None = Query(default=None),
    date_to: date | None = Query(default=None),
    show_archived: bool = Query(default=False),
    _current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
) -> AdminLeadListResponse:
    """Return paginated leads, filters, and dashboard stats (admin & team see all leads)."""
    items, total = await list_admin_leads(
        db,
        page=page,
        page_size=page_size,
        q=q,
        status=status,
        service=service,
        assigned_to=assigned_to,
        date_from=date_from,
        date_to=date_to,
        show_archived=show_archived,
    )
    stats = await compute_dashboard_stats(db)
    total_pages = math.ceil(total / page_size) if total > 0 else 0
    return AdminLeadListResponse(
        items=[AdminLeadSummary.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
        stats=stats,
    )


@router.get("/export.csv")
async def export_leads_csv(
    q: str | None = Query(default=None, max_length=120),
    status: LeadStatus | None = Query(default=None),
    service: str | None = Query(default=None, max_length=64),
    assigned_to: str | None = Query(default=None, max_length=120),
    date_from: date | None = Query(default=None),
    date_to: date | None = Query(default=None),
    show_archived: bool = Query(default=False),
    _admin: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> Response:
    """Admin-only CSV export of filtered leads."""
    items, _total = await list_admin_leads(
        db,
        page=1,
        page_size=5000,
        q=q,
        status=status,
        service=service,
        assigned_to=assigned_to,
        date_from=date_from,
        date_to=date_to,
        show_archived=show_archived,
    )
    csv_data = generate_leads_csv(items)
    return Response(
        content=csv_data,
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": 'attachment; filename="bawaal-leads.csv"',
        },
    )


@router.get("/{lead_id}", response_model=AdminLeadDetail)
async def get_admin_lead_detail(
    lead_id: int,
    _current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
) -> AdminLeadDetail:
    """Return full lead details, threaded notes, and activity timeline."""
    lead, notes, activity = await get_lead_with_history(db, lead_id)
    if lead is None:
        raise AppError(status_code=404, code="not_found", message="Lead not found.")

    base = AdminLeadSummary.model_validate(lead).model_dump()
    return AdminLeadDetail(
        **base,
        notes=[LeadNoteRead.model_validate(n) for n in notes],
        activity=[AuditLogRead.model_validate(a) for a in activity],
    )


@router.patch(
    "/{lead_id}",
    response_model=AdminLeadDetail,
    dependencies=[Depends(verify_csrf_origin)],
)
async def update_admin_lead(
    lead_id: int,
    payload: AdminLeadPatch,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
) -> AdminLeadDetail:
    """Update lead status, read state, archive state, or assignee."""
    lead, _notes, _activity = await get_lead_with_history(db, lead_id)
    if lead is None:
        raise AppError(status_code=404, code="not_found", message="Lead not found.")

    await patch_admin_lead(db, lead=lead, patch=payload, actor=current_user)
    updated, notes, activity = await get_lead_with_history(db, lead_id)
    base = AdminLeadSummary.model_validate(updated).model_dump()
    return AdminLeadDetail(
        **base,
        notes=[LeadNoteRead.model_validate(n) for n in notes],
        activity=[AuditLogRead.model_validate(a) for a in activity],
    )


@router.post(
    "/{lead_id}/notes",
    status_code=201,
    response_model=LeadNoteRead,
    dependencies=[Depends(verify_csrf_origin)],
)
async def create_lead_note(
    lead_id: int,
    payload: LeadNoteCreate,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
) -> LeadNoteRead:
    """Append an internal note to a lead's thread."""
    lead, _notes, _activity = await get_lead_with_history(db, lead_id)
    if lead is None:
        raise AppError(status_code=404, code="not_found", message="Lead not found.")

    note = await add_lead_note(db, lead=lead, actor=current_user, body=payload.body)
    return LeadNoteRead.model_validate(note)


@router.delete(
    "/{lead_id}",
    dependencies=[Depends(verify_csrf_origin)],
)
async def delete_admin_lead(
    lead_id: int,
    admin_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db),
) -> dict[str, bool]:
    """Admin-only permanent lead deletion."""
    lead, _notes, _activity = await get_lead_with_history(db, lead_id)
    if lead is None:
        raise AppError(status_code=404, code="not_found", message="Lead not found.")

    await delete_lead_permanently(db, lead=lead, actor=admin_user)
    return {"ok": True}
