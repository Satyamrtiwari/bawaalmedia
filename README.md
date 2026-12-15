# Bawaal Media

Single-page agency website for **Bawaal Media** featuring the **Marigold Pop** look and toggleable **Bawaal Mode** (dark Signal Ink).

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Animation & Scroll:** GSAP (`ScrollTrigger`), Lenis, Motion
- **Forms & Validation:** React Hook Form, Zod
- **Icons:** Lucide React
- **Backend:** FastAPI (planned; contact form currently runs in mock mode)

## Project Structure

```text
.
├── frontend/
│   ├── public/
│   │   ├── images/        # Hero & brand artwork
│   │   └── team/          # Team portraits & illustrated avatar cutouts
│   └── src/
│       ├── app/           # App Router layout, page, globals, metadata
│       ├── components/    # Page sections & accessible modals
│       ├── data/          # Site copy (site-content.ts) & team roster (team.ts)
│       └── hooks/         # Dialog focus-trap & scroll-lock hooks
```

## Local Development

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts (`frontend/`)

- `npm run dev` — Start development server with Turbopack
- `npm run build` — Build production bundle
- `npm run start` — Serve production build
- `npm run typecheck` — Run TypeScript type checking (`tsc --noEmit`)

## Updating Team Portraits

Team members are configured in `frontend/src/data/team.ts`. Replacing an illustrated avatar with a real photo in `frontend/public/team/` is a one-line `image` path update in `TEAM_MEMBERS`.
