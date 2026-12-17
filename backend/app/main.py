import logging
import time

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.health import router as health_router
from app.api.v1.leads import router as leads_router
from app.core.config import Settings, get_settings
from app.core.errors import error_body, register_exception_handlers
from app.core.logging import configure_logging

logger = logging.getLogger("bawaal.http")


def create_app(settings_override: Settings | None = None) -> FastAPI:
    """Application factory for Bawaal Media FastAPI backend."""
    settings = settings_override or get_settings()
    configure_logging(settings.log_level)

    app = FastAPI(
        title="Bawaal Media API",
        version="1.0.0",
        docs_url="/docs" if settings.app_env != "production" else None,
        redoc_url=None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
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

    return app


app = create_app()
