import secrets

from fastapi import Depends, Header

from app.core.config import Settings, get_settings
from app.core.errors import AppError


def require_admin_key(
    x_admin_key: str | None = Header(default=None, alias="X-Admin-Key"),
    settings: Settings = Depends(get_settings),
) -> None:
    """Validate X-Admin-Key header using constant-time comparison."""
    expected = settings.admin_api_key.strip()
    if not expected:
        raise AppError(
            status_code=503,
            code="admin_not_configured",
            message="Admin access is not configured.",
        )

    provided = (x_admin_key or "").strip()
    if not provided or not secrets.compare_digest(
        provided.encode("utf-8"), expected.encode("utf-8")
    ):
        raise AppError(
            status_code=401,
            code="unauthorized",
            message="Invalid or missing admin credentials.",
        )
