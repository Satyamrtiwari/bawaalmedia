from datetime import datetime, timedelta, timezone
import logging

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings
from app.core.constants import SESSION_ABSOLUTE_MAX_DAYS
from app.core.errors import AppError
from app.core.security import (
    generate_session_token,
    hash_password,
    hash_session_token,
    verify_dummy_password,
    verify_password,
)
from app.models.lead import LoginAttempt, User, UserSession

logger = logging.getLogger("bawaal.auth")


async def bootstrap_first_admin(
    db: AsyncSession,
    settings: Settings,
) -> bool:
    """Idempotently create the first admin from BOOTSTRAP_ADMIN_EMAIL + ARGON2 hash.

    Never overwrites an existing admin or password.
    """
    email = settings.bootstrap_admin_email.strip().lower()
    password_hash = settings.bootstrap_admin_password_hash.strip()
    if not email or not password_hash:
        return False

    if not password_hash.startswith("$argon2"):
        logger.error("bootstrap_admin_invalid_hash_format")
        return False

    existing_admin = (
        await db.execute(select(User.id).where(User.role == "admin").limit(1))
    ).first()
    if existing_admin is not None:
        return False

    existing_email = (
        await db.execute(select(User.id).where(func.lower(User.email) == email).limit(1))
    ).first()
    if existing_email is not None:
        return False

    admin = User(
        name=settings.bootstrap_admin_name.strip() or "Admin",
        email=email,
        password_hash=password_hash,
        role="admin",
        is_active=True,
    )
    db.add(admin)
    await db.commit()
    logger.info("bootstrap_admin_created", extra={"email": email})
    return True


async def _check_login_lockout(
    db: AsyncSession,
    *,
    keys: list[str],
    settings: Settings,
) -> None:
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(seconds=settings.login_rate_limit_window_seconds)

    # Prune old login attempts
    await db.execute(delete(LoginAttempt).where(LoginAttempt.attempted_at < cutoff))
    await db.commit()

    for key in keys:
        count = int(
            (
                await db.execute(
                    select(func.count())
                    .select_from(LoginAttempt)
                    .where(LoginAttempt.key == key, LoginAttempt.attempted_at >= cutoff)
                )
            ).scalar_one()
        )
        if count >= settings.login_rate_limit_max:
            logger.warning(
                "login_rate_limited",
                extra={"reason": "too_many_failed_attempts"},
            )
            raise AppError(
                status_code=429,
                code="too_many_login_attempts",
                message="Too many failed login attempts. Please wait 15 minutes and try again.",
                headers={"Retry-After": str(settings.login_rate_limit_window_seconds)},
            )


async def _record_failed_attempt(db: AsyncSession, keys: list[str]) -> None:
    now = datetime.now(timezone.utc)
    for key in keys:
        db.add(LoginAttempt(key=key, attempted_at=now))
    await db.commit()


async def _clear_attempts(db: AsyncSession, keys: list[str]) -> None:
    await db.execute(delete(LoginAttempt).where(LoginAttempt.key.in_(keys)))
    await db.commit()


async def authenticate_and_create_session(
    db: AsyncSession,
    *,
    email: str,
    password: str,
    client_ip: str,
    settings: Settings,
) -> tuple[User, str]:
    normalized_email = email.strip().lower()
    keys = [f"ip:{client_ip}", f"email:{normalized_email}"]

    await _check_login_lockout(db, keys=keys, settings=settings)

    user = (
        await db.execute(select(User).where(func.lower(User.email) == normalized_email))
    ).scalar_one_or_none()

    if user is None or not user.is_active:
        verify_dummy_password(password)
        await _record_failed_attempt(db, keys)
        logger.warning("login_failed", extra={"reason": "invalid_credentials"})
        raise AppError(
            status_code=401,
            code="invalid_credentials",
            message="Invalid email or password.",
        )

    if not verify_password(password, user.password_hash):
        await _record_failed_attempt(db, keys)
        logger.warning("login_failed", extra={"reason": "invalid_credentials"})
        raise AppError(
            status_code=401,
            code="invalid_credentials",
            message="Invalid email or password.",
        )

    await _clear_attempts(db, keys)

    now = datetime.now(timezone.utc)
    raw_token = generate_session_token()
    token_hash = hash_session_token(raw_token)
    expires_at = now + timedelta(days=SESSION_ABSOLUTE_MAX_DAYS)

    session_obj = UserSession(
        user_id=user.id,
        token_hash=token_hash,
        created_at=now,
        last_seen_at=now,
        expires_at=expires_at,
    )
    user.last_login_at = now
    db.add(session_obj)
    await db.commit()
    await db.refresh(user)
    logger.info("login_succeeded", extra={"user_id": user.id, "role": user.role})
    return user, raw_token


async def revoke_session_by_token(db: AsyncSession, raw_token: str | None) -> None:
    if not raw_token:
        return
    token_hash = hash_session_token(raw_token.strip())
    await db.execute(delete(UserSession).where(UserSession.token_hash == token_hash))
    await db.commit()


async def change_user_password(
    db: AsyncSession,
    *,
    user: User,
    current_password: str,
    new_password: str,
    current_raw_token: str | None,
) -> None:
    if not verify_password(current_password, user.password_hash):
        raise AppError(
            status_code=400,
            code="invalid_current_password",
            message="Current password is incorrect.",
        )

    user.password_hash = hash_password(new_password)
    if current_raw_token:
        keep_hash = hash_session_token(current_raw_token.strip())
        await db.execute(
            delete(UserSession).where(
                UserSession.user_id == user.id,
                UserSession.token_hash != keep_hash,
            )
        )
    else:
        await db.execute(delete(UserSession).where(UserSession.user_id == user.id))
    await db.commit()
