# Bawaal Media

Local full-stack website for **Bawaal Media**: Next.js 15 frontend (Marigold Pop + Bawaal Mode) connected to a FastAPI + async SQLAlchemy 2 + Alembic backend backed by local SQLite.

## Project Structure

```text
.
├── start-local.ps1          # One-step PowerShell script to migrate & start both servers
├── backend/
│   ├── alembic/             # Async Alembic migrations (SQLite)
│   ├── app/
│   │   ├── api/             # /health and /api/v1/leads routers
│   │   ├── core/            # Config, DB, errors, JSON logging, rate limit, auth
│   │   ├── models/          # SQLAlchemy 2 ORM models
│   │   ├── schemas/         # Pydantic v2 validation & response schemas
│   │   ├── scripts/         # CLI helpers (python -m app.scripts.list_leads)
│   │   └── services/        # Lead persistence & SMTP email notifications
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

## Contact Email & Real SMTP on Localhost

- **Contact email (testing mode):** Set in two env variables only (`dev@bawaalmedia.com` by default):
  - `frontend/.env.local`: `NEXT_PUBLIC_CONTACT_EMAIL=dev@bawaalmedia.com`
  - `backend/.env`: `LEAD_NOTIFY_EMAIL=dev@bawaalmedia.com` (supports comma-separated addresses)
  - Switching to `connect@bawaalmedia.com` later only requires updating these two values.

- **Real SMTP setup (`backend/.env`):**
  - If `SMTP_HOST` is blank, lead notifications are safely logged as structured JSON without failing submissions.
  - To send real emails from your machine using a **Gmail App Password** (turn on 2-Step Verification in Google Account → Security → App Passwords):

    ```env
    LEAD_NOTIFY_EMAIL=dev@bawaalmedia.com
    SMTP_HOST=smtp.gmail.com
    SMTP_PORT=587
    SMTP_USERNAME=your.gmail@gmail.com
    SMTP_PASSWORD=your16charapppassword
    SMTP_FROM=your.gmail@gmail.com
    SMTP_USE_TLS=true
    ```

  - Notifications are sent to `LEAD_NOTIFY_EMAIL` from `SMTP_FROM` with the visitor's email set as `Reply-To`. Email failures are logged without losing the saved lead.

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
