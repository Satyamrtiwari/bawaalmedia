from unittest.mock import patch

from httpx import AsyncClient
import pytest
from sqlalchemy import select

from app.core.config import Settings
from app.core.database import normalize_database_url
from app.models.lead import Lead


def valid_lead_payload(**overrides):
    base = {
        "name": "Aarav Shah",
        "email": "aarav@example.com",
        "phone": "+91 9876543210",
        "company": "Masala Labs",
        "services": ["strategy-planning", "content-creation"],
        "message": "We want a bold launch campaign for our beverage brand.",
        "website": "",
    }
    base.update(overrides)
    return base


async def test_create_lead_valid_saves_and_queues_email(
    client: AsyncClient,
    db_session_factory,
    test_settings: Settings,
) -> None:
    captured_messages = []

    def fake_send_smtp(_settings, email_message):
        captured_messages.append(email_message)

    test_settings.smtp_host = "smtp.example.com"
    with patch("app.services.email.send_smtp_email", side_effect=fake_send_smtp):
        response = await client.post("/api/v1/leads", json=valid_lead_payload())

    assert response.status_code == 201
    assert response.json() == {"ok": True, "message": "Message received."}

    async with db_session_factory() as session:
        rows = (await session.execute(select(Lead))).scalars().all()
        assert len(rows) == 1
        saved = rows[0]
        assert saved.name == "Aarav Shah"
        assert saved.email == "aarav@example.com"
        assert saved.services == ["strategy-planning", "content-creation"]
        assert saved.created_at is not None

    assert len(captured_messages) == 1
    sent = captured_messages[0]
    assert sent["From"] == test_settings.smtp_from
    assert sent["To"] == "first@example.com, second@example.com"
    assert sent["Reply-To"] == "aarav@example.com"


async def test_same_name_different_emails_both_saved_and_emailed(
    client: AsyncClient,
    db_session_factory,
    test_settings: Settings,
) -> None:
    captured_messages = []

    def fake_send_smtp(_settings, email_message):
        captured_messages.append(email_message)

    test_settings.smtp_host = "smtp.example.com"
    with patch("app.services.email.send_smtp_email", side_effect=fake_send_smtp):
        resp1 = await client.post(
            "/api/v1/leads",
            json=valid_lead_payload(
                name="Mohasin Bagwan",
                email="first-contact@brand.in",
                message="First brief from the same name with first email.",
            ),
        )
        resp2 = await client.post(
            "/api/v1/leads",
            json=valid_lead_payload(
                name="Mohasin Bagwan",
                email="second-contact@brand.in",
                message="Second brief from the same name with different email.",
            ),
        )

    assert resp1.status_code == 201
    assert resp2.status_code == 201

    async with db_session_factory() as session:
        rows = (
            await session.execute(select(Lead).order_by(Lead.id.asc()))
        ).scalars().all()
        assert len(rows) == 2
        assert [r.name for r in rows] == ["Mohasin Bagwan", "Mohasin Bagwan"]
        assert [r.email for r in rows] == [
            "first-contact@brand.in",
            "second-contact@brand.in",
        ]

    assert len(captured_messages) == 2
    assert captured_messages[0]["Reply-To"] == "first-contact@brand.in"
    assert captured_messages[1]["Reply-To"] == "second-contact@brand.in"


async def test_create_lead_without_smtp_logs_safely_without_body(
    client: AsyncClient,
    db_session_factory,
    caplog,
) -> None:
    secret_body = "Unique secret brief body that must never appear in logs."
    with caplog.at_level("INFO", logger="bawaal.email"):
        response = await client.post(
            "/api/v1/leads",
            json=valid_lead_payload(message=secret_body),
        )

    assert response.status_code == 201
    assert any(r.message == "lead_notification_logged_only" for r in caplog.records)
    assert secret_body not in caplog.text

    async with db_session_factory() as session:
        rows = (await session.execute(select(Lead))).scalars().all()
        assert len(rows) == 1
        assert rows[0].message == secret_body


@pytest.mark.parametrize(
    "override",
    [
        {"name": "A"},
        {"name": "A" * 121},
        {"email": "not-an-email"},
        {"phone": "123"},
        {"phone": "invalid-phone!"},
        {"company": "C" * 121},
        {"services": []},
        {"services": ["non-existent-service"]},
        {
            "services": [
                "strategy-planning",
                "social-media-management",
                "content-creation",
                "design-branding",
                "video-production",
                "website-design-development",
                "performance-marketing",
                "digital-growth-analytics",
                "strategy-planning",
            ]
        },
        {"message": "Too short"},
        {"message": "M" * 2001},
        {"unknown_field": "unexpected"},
    ],
)
async def test_create_lead_validation_failures(
    client: AsyncClient,
    override: dict,
) -> None:
    payload = valid_lead_payload(**override)
    response = await client.post("/api/v1/leads", json=payload)

    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert isinstance(body["error"]["details"], list)
    assert len(body["error"]["details"]) >= 1


async def test_create_lead_honeypot_silently_succeeds_without_saving(
    client: AsyncClient,
    db_session_factory,
    test_settings: Settings,
    caplog,
) -> None:
    test_settings.smtp_host = "smtp.example.com"
    spam_message = "Spam brief body that must never appear in logs."
    with caplog.at_level("WARNING", logger="bawaal.leads"):
        with patch("app.services.email.send_smtp_email") as mock_smtp:
            response = await client.post(
                "/api/v1/leads",
                json=valid_lead_payload(
                    message=spam_message,
                    website="https://spam-bot.example",
                ),
            )

    assert response.status_code == 201
    assert response.json() == {"ok": True, "message": "Message received."}
    mock_smtp.assert_not_called()
    assert any(
        r.message == "lead_honeypot_dropped"
        and getattr(r, "reason", None) == "honeypot_filled"
        for r in caplog.records
    )
    assert spam_message not in caplog.text

    async with db_session_factory() as session:
        rows = (await session.execute(select(Lead))).scalars().all()
        assert len(rows) == 0


async def test_create_lead_rate_limit(client: AsyncClient, caplog) -> None:
    for idx in range(5):
        resp = await client.post(
            "/api/v1/leads",
            json=valid_lead_payload(email=f"user{idx}@example.com"),
        )
        assert resp.status_code == 201

    secret_msg = "Rate-limited message body that must never be logged."
    with caplog.at_level("WARNING", logger="bawaal.leads"):
        limited = await client.post(
            "/api/v1/leads",
            json=valid_lead_payload(
                email="user6@example.com",
                message=secret_msg,
            ),
        )
    assert limited.status_code == 429
    assert "retry-after" in {k.lower() for k in limited.headers.keys()}
    assert limited.json()["error"]["code"] == "rate_limit_exceeded"
    assert any(
        r.message == "lead_rate_limited"
        and getattr(r, "reason", None) == "rate_limit_exceeded"
        for r in caplog.records
    )
    assert secret_msg not in caplog.text


def test_rate_limit_env_configuration(monkeypatch) -> None:
    default_settings = Settings(_env_file=None)
    assert default_settings.rate_limit_max == 5
    assert default_settings.rate_limit_window_seconds == 600

    monkeypatch.setenv("RATE_LIMIT_MAX", "25")
    monkeypatch.setenv("RATE_LIMIT_WINDOW_SECONDS", "120")
    custom_settings = Settings(_env_file=None)
    assert custom_settings.rate_limit_max == 25
    assert custom_settings.rate_limit_window_seconds == 120


async def test_create_lead_email_failure_still_saves_lead(
    client: AsyncClient,
    db_session_factory,
    test_settings: Settings,
) -> None:
    test_settings.smtp_host = "smtp.example.com"
    with patch(
        "app.services.email.send_smtp_email",
        side_effect=RuntimeError("SMTP connection refused"),
    ):
        response = await client.post("/api/v1/leads", json=valid_lead_payload())

    assert response.status_code == 201
    assert response.json() == {"ok": True, "message": "Message received."}

    async with db_session_factory() as session:
        rows = (await session.execute(select(Lead))).scalars().all()
        assert len(rows) == 1
        assert rows[0].email == "aarav@example.com"


async def test_create_lead_sends_via_resend_when_configured(
    client: AsyncClient,
    db_session_factory,
    test_settings: Settings,
    caplog,
) -> None:
    test_settings.resend_api_key = "re_test_key_123"
    test_settings.resend_from = "Bawaal Media <onboarding@resend.dev>"
    captured = {}

    class FakeResponse:
        status_code = 200

        def raise_for_status(self):
            return None

        def json(self):
            return {"id": "email_123"}

    def fake_httpx_post(url, headers=None, json=None, timeout=None):
        captured["url"] = url
        captured["headers"] = headers
        captured["json"] = json
        return FakeResponse()

    with caplog.at_level("INFO", logger="bawaal.email"):
        with patch("app.services.email.httpx.post", side_effect=fake_httpx_post):
            with patch("app.services.email.send_smtp_email") as mock_smtp:
                response = await client.post("/api/v1/leads", json=valid_lead_payload())

    assert response.status_code == 201
    mock_smtp.assert_not_called()
    assert captured["url"] == "https://api.resend.com/emails"
    assert captured["headers"]["Authorization"] == "Bearer re_test_key_123"
    assert captured["json"]["from"] == "Bawaal Media <onboarding@resend.dev>"
    assert captured["json"]["to"] == ["first@example.com", "second@example.com"]
    assert captured["json"]["reply_to"] == "aarav@example.com"
    assert any(
        r.message == "lead_notification_sent"
        and getattr(r, "provider", None) == "resend"
        for r in caplog.records
    )

    async with db_session_factory() as session:
        rows = (await session.execute(select(Lead))).scalars().all()
        assert len(rows) == 1


async def test_create_lead_resend_failure_still_saves_lead(
    client: AsyncClient,
    db_session_factory,
    test_settings: Settings,
    caplog,
) -> None:
    import httpx as real_httpx

    test_settings.resend_api_key = "re_secret_should_never_log"
    req = real_httpx.Request("POST", "https://api.resend.com/emails")
    resp = real_httpx.Response(403, request=req)

    def failing_post(*_args, **_kwargs):
        raise real_httpx.HTTPStatusError("Forbidden", request=req, response=resp)

    with caplog.at_level("ERROR", logger="bawaal.email"):
        with patch("app.services.email.httpx.post", side_effect=failing_post):
            response = await client.post("/api/v1/leads", json=valid_lead_payload())

    assert response.status_code == 201
    assert any(
        r.message == "lead_notification_failed"
        and getattr(r, "provider", None) == "resend"
        and getattr(r, "status_code", None) == 403
        for r in caplog.records
    )
    assert "re_secret_should_never_log" not in caplog.text

    async with db_session_factory() as session:
        rows = (await session.execute(select(Lead))).scalars().all()
        assert len(rows) == 1


async def test_get_leads_admin_auth(
    client: AsyncClient,
    test_settings: Settings,
) -> None:
    missing_resp = await client.get("/api/v1/leads")
    assert missing_resp.status_code == 401
    assert missing_resp.json()["error"]["code"] == "unauthorized"

    wrong_resp = await client.get(
        "/api/v1/leads",
        headers={"X-Admin-Key": "wrong-secret"},
    )
    assert wrong_resp.status_code == 401
    assert wrong_resp.json()["error"]["code"] == "unauthorized"

    ok_resp = await client.get(
        "/api/v1/leads",
        headers={"X-Admin-Key": test_settings.admin_api_key},
    )
    assert ok_resp.status_code == 200
    assert ok_resp.json() == {
        "items": [],
        "total": 0,
        "page": 1,
        "page_size": 20,
        "total_pages": 0,
    }


async def test_get_leads_pagination(
    client: AsyncClient,
    test_settings: Settings,
) -> None:
    for idx in range(5):
        resp = await client.post(
            "/api/v1/leads",
            json=valid_lead_payload(
                name=f"Founder {idx}",
                email=f"founder{idx}@example.com",
            ),
        )
        assert resp.status_code == 201

    headers = {"X-Admin-Key": test_settings.admin_api_key}

    p1 = (await client.get("/api/v1/leads?page=1&page_size=2", headers=headers)).json()
    p2 = (await client.get("/api/v1/leads?page=2&page_size=2", headers=headers)).json()
    p3 = (await client.get("/api/v1/leads?page=3&page_size=2", headers=headers)).json()

    assert p1["total"] == 5
    assert p1["total_pages"] == 3
    assert len(p1["items"]) == 2
    assert len(p2["items"]) == 2
    assert len(p3["items"]) == 1

    returned_ids = [item["id"] for page in (p1, p2, p3) for item in page["items"]]
    assert len(set(returned_ids)) == 5
    assert returned_ids == sorted(returned_ids, reverse=True)


async def test_cors_respects_configured_origin(client: AsyncClient) -> None:
    allowed = await client.options(
        "/api/v1/leads",
        headers={
            "Origin": "https://preview.example.com",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert allowed.headers.get("access-control-allow-origin") == "https://preview.example.com"

    disallowed = await client.options(
        "/api/v1/leads",
        headers={
            "Origin": "https://evil.example.net",
            "Access-Control-Request-Method": "POST",
        },
    )
    assert "access-control-allow-origin" not in disallowed.headers


def test_normalize_database_url_for_neon() -> None:
    url, connect_args = normalize_database_url(
        "postgresql://user:pass@ep-cool.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    )
    assert url == "postgresql+asyncpg://user:pass@ep-cool.aws.neon.tech/neondb"
    assert connect_args == {"ssl": "require"}
