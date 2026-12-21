from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import Settings, get_settings
from app.core.constants import SESSION_ABSOLUTE_MAX_DAYS
from app.core.database import get_db
from app.core.rate_limit import extract_client_ip
from app.core.security import (
    require_user,
    verify_csrf_origin,
)
from app.models.lead import User
from app.schemas.admin import ChangePasswordRequest, LoginRequest, UserRead
from app.services.auth import (
    authenticate_and_create_session,
    change_user_password,
    revoke_session_by_token,
)

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])


def _set_session_cookie(
    response: Response,
    *,
    settings: Settings,
    raw_token: str,
) -> None:
    response.set_cookie(
        key=settings.session_cookie_name,
        value=raw_token,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
        max_age=SESSION_ABSOLUTE_MAX_DAYS * 24 * 60 * 60,
    )


def _clear_session_cookie(response: Response, *, settings: Settings) -> None:
    response.delete_cookie(
        key=settings.session_cookie_name,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/",
    )


@router.post(
    "/login",
    response_model=UserRead,
    dependencies=[Depends(verify_csrf_origin)],
)
async def login(
    request: Request,
    response: Response,
    payload: LoginRequest,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> UserRead:
    """Authenticate user, create DB session, and set HttpOnly cookie."""
    client_ip = extract_client_ip(request, settings.effective_trusted_proxy_hops)
    user, raw_token = await authenticate_and_create_session(
        db,
        email=str(payload.email),
        password=payload.password,
        client_ip=client_ip,
        settings=settings,
    )
    _set_session_cookie(response, settings=settings, raw_token=raw_token)
    return UserRead.model_validate(user)


@router.post(
    "/logout",
    dependencies=[Depends(verify_csrf_origin)],
)
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, bool]:
    """Revoke current session in DB and clear cookie."""
    raw_token = request.cookies.get(settings.session_cookie_name)
    await revoke_session_by_token(db, raw_token)
    _clear_session_cookie(response, settings=settings)
    return {"ok": True}


@router.get("/me", response_model=UserRead)
async def me(current_user: User = Depends(require_user)) -> UserRead:
    """Return currently authenticated user."""
    return UserRead.model_validate(current_user)


@router.post(
    "/change-password",
    dependencies=[Depends(verify_csrf_origin)],
)
async def change_password(
    request: Request,
    payload: ChangePasswordRequest,
    current_user: User = Depends(require_user),
    db: AsyncSession = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> dict[str, str]:
    """Change current user's password and revoke other active sessions."""
    raw_token = request.cookies.get(settings.session_cookie_name)
    await change_user_password(
        db,
        user=current_user,
        current_password=payload.current_password,
        new_password=payload.new_password,
        current_raw_token=raw_token,
    )
    return {"message": "Password updated successfully."}
