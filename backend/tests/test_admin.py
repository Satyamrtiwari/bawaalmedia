from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

from httpx import AsyncClient
from sqlalchemy import select

from app.core.config import Settings
from app.core.rate_limit import extract_client_ip
from app.core.security import hash_password, hash_session_token
from app.models.lead import Lead, User, UserSession
from app.services.auth import bootstrap_first_admin


async def _create_user(db_session_factory, *, name: str, email: str, password: str, role: str) -> User:
    async with db_session_factory() as session:
        user = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role=role,
            is_active=True,
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        return user


async def _login(client: AsyncClient, email: str, password: str):
    return await client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )


async def test_bootstrap_first_admin_idempotent_and_rejects_plain_password(
    db_session_factory,
) -> None:
    pw_hash = hash_password("StrongAdminPass123!")
    bad_settings = Settings(
        _env_file=None,
        bootstrap_admin_email="admin@example.com",
        bootstrap_admin_password_hash="plain-text-not-allowed",
    )
    async with db_session_factory() as session:
        created_bad = await bootstrap_first_admin(session, bad_settings)
        assert created_bad is False

    good_settings = Settings(
        _env_file=None,
        bootstrap_admin_email="admin@example.com",
        bootstrap_admin_password_hash=pw_hash,
        bootstrap_admin_name="Founder",
    )
    async with db_session_factory() as session:
        created_first = await bootstrap_first_admin(session, good_settings)
        assert created_first is True
        created_second = await bootstrap_first_admin(session, good_settings)
        assert created_second is False

        users = (await session.execute(select(User))).scalars().all()
        assert len(users) == 1
        assert users[0].role == "admin"
        assert users[0].password_hash.startswith("$argon2")


async def test_login_logout_me_and_generic_error(
    client: AsyncClient, db_session_factory
) -> None:
    await _create_user(
        db_session_factory,
        name="Admin User",
        email="admin@example.com",
        password="CorrectPassword123!",
        role="admin",
    )

    unauth = await client.get("/api/v1/auth/me")
    assert unauth.status_code == 401

    wrong_pw = await _login(client, "admin@example.com", "WrongPassword!")
    unknown_email = await _login(client, "nobody@example.com", "WrongPassword!")
    assert wrong_pw.status_code == 401
    assert unknown_email.status_code == 401
    assert wrong_pw.json()["error"]["message"] == unknown_email.json()["error"]["message"]

    ok = await _login(client, "admin@example.com", "CorrectPassword123!")
    assert ok.status_code == 200
    assert ok.json()["role"] == "admin"
    assert "password_hash" not in ok.text
    set_cookie = ok.headers.get("set-cookie", "").lower()
    assert "httponly" in set_cookie
    assert "samesite=lax" in set_cookie

    me = await client.get("/api/v1/auth/me")
    assert me.status_code == 200
    assert me.json()["email"] == "admin@example.com"

    out = await client.post("/api/v1/auth/logout")
    assert out.status_code == 200
    assert (await client.get("/api/v1/auth/me")).status_code == 401


async def test_session_idle_timeout_and_absolute_max(
    client: AsyncClient, db_session_factory
) -> None:
    await _create_user(
        db_session_factory,
        name="Admin User",
        email="admin@example.com",
        password="CorrectPassword123!",
        role="admin",
    )

    login_resp = await _login(client, "admin@example.com", "CorrectPassword123!")
    assert login_resp.status_code == 200
    raw_token = client.cookies.get("bawaal_session")
    assert raw_token is not None

    # Simulate 9 hours of inactivity (exceeds 8h idle timeout)
    async with db_session_factory() as session:
        sess = (
            await session.execute(
                select(UserSession).where(
                    UserSession.token_hash == hash_session_token(raw_token)
                )
            )
        ).scalar_one()
        sess.last_seen_at = datetime.now(timezone.utc) - timedelta(hours=9)
        await session.commit()

    assert (await client.get("/api/v1/auth/me")).status_code == 401

    # Login again and simulate passing 7-day absolute max
    await _login(client, "admin@example.com", "CorrectPassword123!")
    raw_token_2 = client.cookies.get("bawaal_session")
    assert raw_token_2 is not None
    async with db_session_factory() as session:
        sess = (
            await session.execute(
                select(UserSession).where(
                    UserSession.token_hash == hash_session_token(raw_token_2)
                )
            )
        ).scalar_one()
        sess.expires_at = datetime.now(timezone.utc) - timedelta(minutes=1)
        await session.commit()

    assert (await client.get("/api/v1/auth/me")).status_code == 401


async def test_login_brute_force_lockout(
    client: AsyncClient, db_session_factory
) -> None:
    await _create_user(
        db_session_factory,
        name="Admin User",
        email="admin@example.com",
        password="CorrectPassword123!",
        role="admin",
    )
    for _ in range(5):
        resp = await _login(client, "admin@example.com", "WrongPassword!")
        assert resp.status_code == 401

    locked = await _login(client, "admin@example.com", "CorrectPassword123!")
    assert locked.status_code == 429
    assert "retry-after" in {k.lower() for k in locked.headers.keys()}


async def test_csrf_origin_validation(client: AsyncClient, db_session_factory) -> None:
    await _create_user(
        db_session_factory,
        name="Admin User",
        email="admin@example.com",
        password="CorrectPassword123!",
        role="admin",
    )
    evil = await client.post(
        "/api/v1/auth/login",
        headers={"Origin": "https://evil.example.net"},
        json={"email": "admin@example.com", "password": "CorrectPassword123!"},
    )
    assert evil.status_code == 403
    assert evil.json()["error"]["code"] == "csrf_origin_denied"

    allowed = await client.post(
        "/api/v1/auth/login",
        headers={"Origin": "https://preview.example.com"},
        json={"email": "admin@example.com", "password": "CorrectPassword123!"},
    )
    assert allowed.status_code == 200


async def test_change_password_revokes_other_sessions(
    client: AsyncClient, db_session_factory
) -> None:
    await _create_user(
        db_session_factory,
        name="Admin User",
        email="admin@example.com",
        password="OldPassword123!",
        role="admin",
    )
    await _login(client, "admin@example.com", "OldPassword123!")
    token_one = client.cookies.get("bawaal_session")
    await _login(client, "admin@example.com", "OldPassword123!")
    token_two = client.cookies.get("bawaal_session")
    assert token_one != token_two

    changed = await client.post(
        "/api/v1/auth/change-password",
        json={
            "current_password": "OldPassword123!",
            "new_password": "NewStrongPassword456!",
        },
    )
    assert changed.status_code == 200
    assert (await client.get("/api/v1/auth/me")).status_code == 200

    # Other session should now be revoked
    client.cookies.set("bawaal_session", token_one)
    assert (await client.get("/api/v1/auth/me")).status_code == 401


async def test_team_role_rbac_gets_403_on_admin_only_routes(
    client: AsyncClient, db_session_factory
) -> None:
    await _create_user(
        db_session_factory,
        name="Team Member",
        email="team@example.com",
        password="TeamPassword123!",
        role="team",
    )
    post = await client.post(
        "/api/v1/leads",
        json={
            "name": "Client One",
            "email": "client1@example.com",
            "services": ["strategy-planning"],
            "message": "Need help planning our next digital campaign.",
            "website": "",
        },
    )
    assert post.status_code == 201

    login_resp = await _login(client, "team@example.com", "TeamPassword123!")
    assert login_resp.status_code == 200

    # Team sees ALL leads and can update/note/archive
    listing = await client.get("/api/v1/admin/leads")
    assert listing.status_code == 200
    assert listing.json()["total"] == 1
    lead_id = listing.json()["items"][0]["id"]

    patched = await client.patch(
        f"/api/v1/admin/leads/{lead_id}",
        json={"status": "contacted"},
    )
    assert patched.status_code == 200

    # Admin-only endpoints MUST return 403 for team role
    export_resp = await client.get("/api/v1/admin/leads/export.csv")
    assert export_resp.status_code == 403

    delete_resp = await client.delete(f"/api/v1/admin/leads/{lead_id}")
    assert delete_resp.status_code == 403


async def test_lead_workflow_notes_timeline_archive_filters_stats_and_csv(
    client: AsyncClient, db_session_factory
) -> None:
    await _create_user(
        db_session_factory,
        name="Founder Admin",
        email="admin@example.com",
        password="AdminPassword123!",
        role="admin",
    )
    await client.post(
        "/api/v1/leads",
        json={
            "name": "Riya Brand",
            "email": "riya@brand.in",
            "company": "Riya Co",
            "services": ["design-branding", "content-creation"],
            "message": "Looking for branding and reels production support.",
            "website": "",
        },
    )
    await _login(client, "admin@example.com", "AdminPassword123!")

    listing = await client.get("/api/v1/admin/leads")
    assert listing.status_code == 200
    payload = listing.json()
    assert payload["total"] == 1
    assert payload["stats"]["unread"] == 1
    assert payload["stats"]["new_today"] == 1
    assert payload["stats"]["new_this_week"] == 1
    assert len(payload["stats"]["last_30_days"]) == 30
    assert payload["stats"]["top_services"][0]["count"] == 1

    lead_id = payload["items"][0]["id"]

    # Reject invalid assignee
    bad_assignee = await client.patch(
        f"/api/v1/admin/leads/{lead_id}",
        json={"assigned_to": "Not On Team"},
    )
    assert bad_assignee.status_code == 422

    # Update status, assignee, mark read
    patched = await client.patch(
        f"/api/v1/admin/leads/{lead_id}",
        json={
            "status": "proposal_sent",
            "assigned_to": "Mohasin Bagwan",
            "is_read": True,
        },
    )
    assert patched.status_code == 200
    assert patched.json()["status"] == "proposal_sent"
    assert patched.json()["assigned_to"] == "Mohasin Bagwan"

    # Add threaded note
    note_resp = await client.post(
        f"/api/v1/admin/leads/{lead_id}/notes",
        json={"body": "Called Riya — sending quote by tomorrow."},
    )
    assert note_resp.status_code == 201
    assert note_resp.json()["author_name"] == "Founder Admin"

    # Archive -> hidden by default, shown when show_archived=true
    archived = await client.patch(
        f"/api/v1/admin/leads/{lead_id}",
        json={"is_archived": True},
    )
    assert archived.status_code == 200
    assert (await client.get("/api/v1/admin/leads")).json()["total"] == 0
    assert (await client.get("/api/v1/admin/leads?show_archived=true")).json()["total"] == 1

    # Restore
    restored = await client.patch(
        f"/api/v1/admin/leads/{lead_id}",
        json={"is_archived": False},
    )
    assert restored.status_code == 200

    # Verify detail contains note thread + audit timeline
    detail = (await client.get(f"/api/v1/admin/leads/{lead_id}")).json()
    assert len(detail["notes"]) == 1
    actions = {ev["action"] for ev in detail["activity"]}
    assert {
        "lead_created",
        "status_changed",
        "assignee_changed",
        "marked_read",
        "note_added",
        "lead_archived",
        "lead_restored",
    }.issubset(actions)

    # Date filter + CSV export + admin delete
    today_iso = datetime.now(timezone.utc).date().isoformat()
    csv_resp = await client.get(
        f"/api/v1/admin/leads/export.csv?date_from={today_iso}&date_to={today_iso}"
    )
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers.get("content-type", "")
    assert "Riya Brand" in csv_resp.text

    deleted = await client.delete(f"/api/v1/admin/leads/{lead_id}")
    assert deleted.status_code == 200
    assert (await client.get("/api/v1/admin/leads")).json()["total"] == 0


def test_trusted_proxy_hops_and_spoofed_xff() -> None:
    req = SimpleNamespace(
        client=SimpleNamespace(host="10.0.0.1"),
        headers={"x-forwarded-for": "203.0.113.99, 198.51.100.2, 10.20.0.5"},
    )
    # 0 hops: ignore XFF completely
    assert extract_client_ip(req, 0) == "10.0.0.1"
    # 1 hop (Render direct): trust rightmost hop, never spoofed first entry
    assert extract_client_ip(req, 1) == "10.20.0.5"
    # 2 hops (Vercel proxy -> Render): trust 2nd from right, never spoofed first entry
    assert extract_client_ip(req, 2) == "198.51.100.2"
    # More trusted hops than header entries: fall back to socket host
    assert extract_client_ip(req, 5) == "10.0.0.1"
