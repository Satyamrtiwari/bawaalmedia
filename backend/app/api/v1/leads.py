import logging
import math

from fastapi import APIRouter, BackgroundTasks, Depends, Query, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_leads_rate_limiter
from app.core.config import Settings, get_settings
from app.core.database import get_db
from app.core.errors import AppError
from app.core.rate_limit import InMemoryRateLimiter, extract_client_ip
from app.core.security import require_admin_key
from app.schemas.lead import (
    LeadCreate,
    LeadCreateResponse,
    LeadListResponse,
    LeadRead,
)
from app.services.admin_leads import record_audit_event
from app.services.email import send_lead_notification_task
from app.services.leads import create_lead, list_leads

logger = logging.getLogger("bawaal.leads")

router = APIRouter(prefix="/api/v1/leads", tags=["leads"])


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=LeadCreateResponse,
)
async def submit_lead(
    request: Request,
    payload: LeadCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
    rate_limiter: InMemoryRateLimiter = Depends(get_leads_rate_limiter),
) -> LeadCreateResponse:
    """Validate, rate-limit, persist, and queue notification for a new lead."""
    client_ip = extract_client_ip(request, settings.effective_trusted_proxy_hops)
    rate_limiter.configure(
        settings.rate_limit_max,
        settings.rate_limit_window_seconds,
    )
    try:
        rate_limiter.check(client_ip)
    except AppError:
        logger.warning(
            "lead_rate_limited",
            extra={
                "client_ip": client_ip,
                "reason": "rate_limit_exceeded",
                "rate_limit_max": settings.rate_limit_max,
                "rate_limit_window_seconds": settings.rate_limit_window_seconds,
            },
        )
        raise

    if payload.website and payload.website.strip():
        logger.warning(
            "lead_honeypot_dropped",
            extra={
                "client_ip": client_ip,
                "reason": "honeypot_filled",
            },
        )
        return LeadCreateResponse()

    lead = await create_lead(db, payload)
    await record_audit_event(
        db,
        actor=None,
        action="lead_created",
        target_type="lead",
        target_id=lead.id,
        detail="Submitted via website contact form",
    )
    await db.commit()
    logger.info(
        "lead_created",
        extra={
            "lead_id": lead.id,
            "service_count": len(lead.services),
        },
    )

    background_tasks.add_task(
        send_lead_notification_task,
        settings=settings,
        lead_id=lead.id,
        name=lead.name,
        visitor_email=lead.email,
        phone=lead.phone,
        company=lead.company,
        services=list(lead.services),
        message=lead.message,
        created_at=lead.created_at,
    )

    return LeadCreateResponse()


@router.get(
    "",
    response_model=LeadListResponse,
    dependencies=[Depends(require_admin_key)],
)
async def get_leads(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
) -> LeadListResponse:
    """Return paginated leads for authorized admins."""
    items, total = await list_leads(db, page=page, page_size=page_size)
    total_pages = math.ceil(total / page_size) if total > 0 else 0
    return LeadListResponse(
        items=[LeadRead.model_validate(item) for item in items],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )
