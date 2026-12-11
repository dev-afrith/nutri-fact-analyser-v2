# Nutri Fact Analyser — Task Tracker

**Current Phase:** Phase 9 — Delivered (Local Verification Complete; External Credentials Pending)

## Completed
- [x] Phase 0: Workspace, Stitch designs (27 screens + design system), and dev environment audited; Git, `.gitignore`, `.env.example`, and shared docs created.
- [x] Phase 1–2: Vite + local Tailwind CSS + Botanical Precision tokens + Lucide Icons + all 11 responsive pages built (`npm run build` passed).
- [x] Phase 3–5: Spring Boot 3.4.5 backend, Flyway MySQL migrations (`V1__init_schema.sql`, `V2__seed_indian_and_natural_foods.sql`), JWT auth, Health Calculations, Suitability Rules, Alternative Engine, Gemini/USDA/Open Food Facts/OCR integrations implemented.
- [x] Phase 6: Three.js 3D landing hero, 3D interactive hydration bottle, and GSAP stagger/counter animations implemented.
- [x] Phase 7: Frontend wired to Spring Boot REST API + PWA manifest & service worker configured.
- [x] Phase 8: Backend JUnit & Spring Boot integration tests passed (6/6 on H2 MySQL-mode test profile); Playwright browser tests passed (6/6 across 390px, 768px, 1440px viewports and dark mode).
- [x] Phase 9: Startup/stop scripts (`scripts/start-dev.cmd`, `scripts/stop-dev.cmd`) created and Git checkpoints committed.

## Pending Manual Configuration / Blockers
- **MySQL 8 Live Connection:** `MySQL80` is running on port `3306`, but `root` requires a password. Copy `.env.example` to `.env` and set `DB_PASSWORD` to run Flyway migrations (`V1`, `V2`) against `nutri_fact_analyser`.
- **Gemini AI:** Set `GEMINI_API_KEY` in `.env` for live AI image recognition (otherwise `/api/scan/recognize` returns `503 Service Unavailable` with fallback guidance to Manual Search / Barcode / OCR).
- **Optional:** Set `USDA_API_KEY` (defaults to `DEMO_KEY`), `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`, and `MAIL_HOST`/`MAIL_USERNAME`/`MAIL_PASSWORD` if desired.
