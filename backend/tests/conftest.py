from collections.abc import AsyncGenerator
from pathlib import Path

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import leads_rate_limiter
from app.core.config import Settings, get_settings
from app.core.database import create_engine_and_sessionmaker, get_db
from app.main import create_app
from app.models import Base


@pytest.fixture
def test_settings(tmp_path: Path) -> Settings:
    db_path = tmp_path / "test_bawaal.db"
    return Settings(
        _env_file=None,
        app_env="test",
        log_level="WARNING",
        database_url=f"sqlite+aiosqlite:///{db_path.as_posix()}",
        cors_origins="https://preview.example.com",
        frontend_origin="https://preview.example.com",
        cookie_secure=False,
        admin_api_key="test-super-secret-admin-key",
        lead_notify_email="first@example.com, second@example.com",
        resend_api_key="",
        smtp_host="",
        smtp_from="noreply@example.com",
        rate_limit_max=5,
        rate_limit_window_seconds=600,
        login_rate_limit_max=5,
        login_rate_limit_window_seconds=900,
        trusted_proxy_hops=0,
    )


@pytest.fixture
async def db_session_factory(test_settings: Settings):
    engine, session_factory = create_engine_and_sessionmaker(
        test_settings.database_url
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    try:
        yield session_factory
    finally:
        await engine.dispose()


@pytest.fixture
async def client(
    test_settings: Settings, db_session_factory
) -> AsyncGenerator[AsyncClient, None]:
    leads_rate_limiter.reset()
    leads_rate_limiter.configure(
        test_settings.rate_limit_max,
        test_settings.rate_limit_window_seconds,
    )

    app = create_app(settings_override=test_settings)

    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        async with db_session_factory() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_settings] = lambda: test_settings

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        yield ac

    app.dependency_overrides.clear()
    leads_rate_limiter.reset()
