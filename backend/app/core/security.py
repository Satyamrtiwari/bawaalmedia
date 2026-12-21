from datetime import datetime, timedelta, timezone
import hashlib
import secrets

from fastapi import Depends, Header, Request
from pwdlib import PasswordHash
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.constants import (
    SESSION_ABSOLUTE_MAX_DAYS,
    SESSION_IDLE_TIMEOUT_HOURS,
)
from app.core.database import get_db
from app.core.errors import AppError
from app.models.lead import User, UserSession

_password_hasher = PasswordHash.recommended()
_DUMMY_HASH = _password_hasher.hash("dummy-constant-time-verification-password")


def hash_password(plain_password: str) -> str:
    """Hash a password using Argon2id."""
    return _password_hasher.hash(plain_password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a password against an Argon2id hash (returns False on bad hash)."""
    try:
        return _password_hasher.verify(plain_password, password_hash)
    except Exception:
        return False


def verify_dummy_password(plain_password: str) -> None:
    """Run a constant-time dummy verification when an account does not exist."""
    try:
        _password_hasher.verify(plain_password, _DUMMY_HASH)
    except Exception:
        pass


def generate_session_token() -> str:
    return secrets.token_urlsafe(32)


def hash_session_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def ensure_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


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


def verify_csrf_origin(
    request: Request,
    settings: Settings = Depends(get_settings),
) -> None:
    """Validate Origin header on cookie-authenticated state-changing requests."""
    if request.method in {"GET", "HEAD", "OPTIONS"}:
        return

    origin = request.headers.get("origin", "").strip().rstrip("/")
    if not origin:
        # Allow requests without Origin header (e.g. non-browser CLI/tests),
        # while browsers always send Origin on cross-origin/fetch state changes.
        return

    if origin not in settings.allowed_csrf_origins:
        raise AppError(
            status_code=403,
            code="csrf_origin_denied",
            message="Request origin is not allowed.",
        )


async def require_user(
    request: Request,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> User:
    """Authenticate current user via hashed DB session cookie with idle + absolute expiry."""
    raw_token = request.cookies.get(settings.session_cookie_name, "").strip()
    if not raw_token:
        raise AppError(
            status_code=401,
            code="unauthorized",
            message="Authentication required.",
        )

    token_hash = hash_session_token(raw_token)
    stmt = (
        select(UserSession, User)
        .join(User, UserSession.user_id == User.id)
        .where(UserSession.token_hash == token_hash)
    )
    row = (await db.execute(stmt)).first()
    if not row:
        raise AppError(
            status_code=401,
            code="unauthorized",
            message="Session expired or invalid.",
        )

    session_obj, user = row
    now = datetime.now(timezone.utc)
    expires_at = ensure_utc(session_obj.expires_at)
    last_seen_at = ensure_utc(session_obj.last_seen_at)
    idle_deadline = last_seen_at + timedelta(hours=SESSION_IDLE_TIMEOUT_HOURS)

    if not user.is_active or now >= expires_at or now >= idle_deadline:
        await db.execute(delete(UserSession).where(UserSession.id == session_obj.id))
        await db.commit()
        raise AppError(
            status_code=401,
            code="unauthorized",
            message="Session expired or invalid.",
        )

    session_obj.last_seen_at = now
    await db.commit()
    return user


async def require_admin(
    current_user: User = Depends(require_user),
) -> User:
    """Enforce admin role strictly on the server."""
    if current_user.role != "admin":
        raise AppError(
            status_code=403,
            code="forbidden",
            message="Admin access is required for this action.",
        )
    return current_user
