from contextlib import asynccontextmanager
import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.health import router as health_router
from app.api.v1.admin_leads import router as admin_leads_router
from app.api.v1.auth import router as auth_router
from app.api.v1.leads import router as leads_router
from app.core.config import Settings, get_settings
from app.core.database import get_session_factory
from app.core.errors import error_body, register_exception_handlers
from app.core.logging import configure_logging
from app.services.auth import bootstrap_first_admin

logger = logging.getLogger("bawaal.http")


def create_app(settings_override: Settings | None = None) -> FastAPI:
    """Application factory for Bawaal Media FastAPI backend."""
    settings = settings_override or get_settings()
    configure_logging(settings.log_level)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        if (
            settings_override is None
            and settings.bootstrap_admin_email.strip()
            and settings.bootstrap_admin_password_hash.strip()
        ):
            try:
                async with get_session_factory()() as session:
                    await bootstrap_first_admin(session, settings)
            except Exception as exc:
                logger.error(
                    "bootstrap_admin_failed",
                    extra={"error_type": type(exc).__name__},
                )
        yield

    app = FastAPI(
        title="Bawaal Media API",
        version="1.1.0",
        docs_url="/docs" if settings.app_env != "production" else None,
        redoc_url=None,
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-Admin-Key"],
    )

    @app.middleware("http")
    async def request_guard_and_log(request: Request, call_next):
        content_length = request.headers.get("content-length")
        if content_length:
            try:
                if int(content_length) > settings.max_body_bytes:
                    return JSONResponse(
                        status_code=413,
                        content=error_body(
                            "payload_too_large",
                            "Request payload exceeds the allowed size limit.",
                        ),
                    )
            except ValueError:
                return JSONResponse(
                    status_code=400,
                    content=error_body(
                        "invalid_content_length",
                        "Invalid Content-Length header.",
                    ),
                )

        start = time.perf_counter()
        response = await call_next(request)
        duration_ms = round((time.perf_counter() - start) * 1000, 2)

        logger.info(
            "http_request",
            extra={
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": duration_ms,
            },
        )
        return response

    register_exception_handlers(app)
    app.include_router(health_router)
    app.include_router(leads_router)
    app.include_router(auth_router)
    app.include_router(admin_leads_router)

    return app


app = create_app()
