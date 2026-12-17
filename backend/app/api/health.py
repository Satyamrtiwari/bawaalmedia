from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.errors import AppError

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check(db: AsyncSession = Depends(get_db)) -> dict[str, str]:
    """Liveness and database connectivity check."""
    try:
        await db.execute(text("SELECT 1"))
    except Exception as exc:
        raise AppError(
            status_code=503,
            code="database_unavailable",
            message="Database health check failed.",
        ) from exc

    return {"status": "ok", "database": "ok"}
