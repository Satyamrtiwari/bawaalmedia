import pytest
from httpx import ASGITransport, AsyncClient

from app.core.database import get_db
from app.main import create_app


async def test_health_ok(client: AsyncClient) -> None:
    response = await client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


async def test_health_database_failure_returns_consistent_json_error(
    test_settings,
) -> None:
    app = create_app(settings_override=test_settings)

    class BrokenSession:
        async def execute(self, _stmt):
            raise RuntimeError("DB unreachable")

    async def broken_db():
        yield BrokenSession()

    app.dependency_overrides[get_db] = broken_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://testserver") as ac:
        response = await ac.get("/health")

    assert response.status_code == 503
    body = response.json()
    assert body["error"]["code"] == "database_unavailable"
    assert "traceback" not in response.text.lower()
