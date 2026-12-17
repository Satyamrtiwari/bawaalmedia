from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.lead import Lead
from app.schemas.lead import LeadCreate


async def create_lead(db: AsyncSession, payload: LeadCreate) -> Lead:
    """Persist a validated lead and return the created ORM row."""
    lead = Lead(
        name=payload.name,
        email=str(payload.email),
        phone=payload.phone,
        company=payload.company,
        services=list(payload.services),
        message=payload.message,
    )
    db.add(lead)
    await db.commit()
    await db.refresh(lead)
    return lead


async def list_leads(
    db: AsyncSession,
    *,
    page: int,
    page_size: int,
) -> tuple[list[Lead], int]:
    """Return a paginated slice of leads ordered newest-first plus total count."""
    total_stmt = select(func.count()).select_from(Lead)
    total = int((await db.execute(total_stmt)).scalar_one())

    offset = (page - 1) * page_size
    items_stmt = (
        select(Lead)
        .order_by(Lead.created_at.desc(), Lead.id.desc())
        .offset(offset)
        .limit(page_size)
    )
    items = list((await db.execute(items_stmt)).scalars().all())
    return items, total
