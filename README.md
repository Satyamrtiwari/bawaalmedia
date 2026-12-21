# Bawaal Media

Local full-stack website for **Bawaal Media**: Next.js 15 frontend (Marigold Pop + Bawaal Mode) connected to a FastAPI + async SQLAlchemy 2 + Alembic backend backed by local SQLite.

## Project Structure

```text
.
├── start-local.ps1          # One-step PowerShell script to migrate & start both servers
├── backend/
│   ├── alembic/             # Async Alembic migrations (SQLite)
│   ├── app/
│   │   ├── api/             # /health, /api/v1/leads, /api/v1/auth, /api/v1/admin/leads
│   │   ├── core/            # Config, DB, errors, JSON logging, rate limit, auth/RBAC
│   │   ├── models/          # SQLAlchemy 2 ORM models
│   │   ├── schemas/         # Pydantic v2 validation & response schemas
│   │   ├── scripts/         # CLI helpers (list_leads, test_email, hash_password, create_admin, reset_password)
│   │   └── services/        # Lead persistence, auth, admin dashboard & email notifications
│   ├── tests/               # pytest test suite
│   ├── .env.example
│   └── requirements.txt
└── frontend/
    ├── public/              # Brand artwork & team portraits
    ├── src/
    └── .env.example
```

---

## One-Time Setup

### Backend
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
Copy-Item .env.example .env
```

### Frontend
```powershell
cd frontend
npm install
Copy-Item .env.example .env.local
```

---

## One-Step Local Start

From the project root (`Bawaal media`), run:

```powershell
.\start-local.ps1
```

This script:
1. Creates `backend/.env` and `frontend/.env.local` from `.env.example` if missing.
2. Runs `alembic upgrade head` in `backend/`.
3. Starts FastAPI (`uvicorn app.main:app --reload --port 8000`) and Next.js (`npm run dev` on port `3000`).
4. Pressing `Ctrl+C` stops both servers cleanly.

---

## Checking Saved Leads in the Terminal

To print all leads stored in `backend/bawaal.db` without calling the admin HTTP endpoint:

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.scripts.list_leads
```

---

## Admin Panel (`/admin`)

- **Routes:**
  - `/admin/login` — Sign in with email & password (shows a waking-up notice if the API takes > 5s).
  - `/admin` — Protected leads dashboard (8 stat cards, 30-day leads chart, most-requested services, search/status/service/assignee/date-range/archived filters, unread dot, CSV export for admins, centred lead detail modal with notes thread, activity timeline, archive/restore, admin-only delete, and `"Reply by email"`).
  - `/api/v1/[...path]` — Next.js same-origin proxy forwarding only `auth/*` and `admin/*` requests to `BACKEND_API_URL` (so HttpOnly session cookies stay first-party on Vercel).
  - `robots.ts` disallows `/admin`, `/admin/`, and `/api/`.

- **Admin environment variables (`backend/.env`):**
  - `BOOTSTRAP_ADMIN_EMAIL` — Initial admin email (created once on startup if no admin exists).
  - `BOOTSTRAP_ADMIN_PASSWORD_HASH` — Argon2id hash generated with `hash_password` (never store a plain password).
  - `FRONTEND_ORIGIN` — Exact frontend origin allowed for CSRF checks (e.g. `http://localhost:3000` or `https://bawaalmedia.vercel.app`).
  - `COOKIE_SECURE` — `false` on localhost HTTP, `true` in production HTTPS.
  - `TRUSTED_PROXY_HOPS` — Number of trusted reverse-proxy hops when extracting client IP (`0` locally; `1` for direct Render traffic, `2` when traversing Vercel proxy → Render).

- **Frontend environment variable (`frontend/.env.local` / Vercel):**
  - `BACKEND_API_URL` — Server-side backend URL used by the `/api/v1/[...path]` proxy (defaults to `NEXT_PUBLIC_API_URL` if omitted).

- **Admin CLI scripts (`backend/`):**

```powershell
# Generate an Argon2id password hash for BOOTSTRAP_ADMIN_PASSWORD_HASH
.\.venv\Scripts\python.exe -m app.scripts.hash_password

# Create an admin (or team) account locally
.\.venv\Scripts\python.exe -m app.scripts.create_admin --email dev@bawaalmedia.com --name "Admin" --role admin

# Reset an existing user's password and revoke all active sessions
.\.venv\Scripts\python.exe -m app.scripts.reset_password --email dev@bawaalmedia.com
```

---

## Contact Email & Real SMTP on Localhost

- **Contact email (testing mode):** Set in two env variables only (`dev@bawaalmedia.com` by default):
  - `frontend/.env.local`: `NEXT_PUBLIC_CONTACT_EMAIL=dev@bawaalmedia.com`
  - `backend/.env`: `LEAD_NOTIFY_EMAIL=dev@bawaalmedia.com` (supports comma-separated addresses)
  - Switching to `connect@bawaalmedia.com` later only requires updating these two values.

- **Email delivery (`backend/.env`):**
  - **Resend (HTTPS port `443`, recommended for cloud/Render):** Set `RESEND_API_KEY` (and `RESEND_FROM`, defaulting to `Bawaal Media <onboarding@resend.dev>`). When `RESEND_API_KEY` is set, notifications are sent via Resend with visitor `Reply-To`.
  - **SMTP (localhost):** When `RESEND_API_KEY` is blank and `SMTP_HOST` is set (cPanel SSL `465` or Gmail STARTTLS `587`), notifications are sent via SMTP.
  - **Log-only fallback:** If both `RESEND_API_KEY` and `SMTP_HOST` are blank, lead notifications are safely logged as structured JSON without failing submissions.
  - Email failures are logged without losing the saved lead.

- **Rate limiting (`backend/.env`):**
  - Controlled by `RATE_LIMIT_MAX` (default `5` for production) and `RATE_LIMIT_WINDOW_SECONDS` (default `600`).
  - For local testing, you can raise `RATE_LIMIT_MAX` (for example `RATE_LIMIT_MAX=100` and `RATE_LIMIT_WINDOW_SECONDS=60`) in `backend/.env`.

---

### Test Real SMTP Email Delivery

```powershell
cd backend
.\.venv\Scripts\python.exe -m app.scripts.test_email
```

## Running Tests & Checks

### Backend (`pytest`)
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend (`typecheck` & `build`)
```powershell
cd frontend
npm run typecheck
npm run build
```
