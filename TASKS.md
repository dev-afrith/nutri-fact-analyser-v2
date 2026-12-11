# Nutri Fact Analyser — Task Tracker

**Current Phase:** Phase 8 — Testing & Verification

## Completed
- [x] Phase 0: Workspace, Stitch designs, and dev environment audited; Git, `.gitignore`, `.env.example`, and shared docs created.
- [x] Phase 1–2: Vite + local Tailwind CSS + Botanical Precision tokens + Lucide Icons + all 11 responsive pages built (`npm run build` passed).
- [x] Phase 3–5: Spring Boot 3.4.5 backend, Flyway MySQL migrations (`V1__init_schema.sql`, `V2__seed_indian_and_natural_foods.sql`), JWT auth, Health Calculations, Suitability Rules, Alternative Engine, Gemini/USDA/Open Food Facts/OCR integrations implemented.
- [x] Phase 6: Three.js 3D landing hero, 3D interactive hydration bottle, and GSAP stagger/counter animations implemented.
- [x] Phase 7: Frontend wired to Spring Boot REST API + PWA manifest & service worker configured.
- [x] Phase 9 (partial): Windows startup/stop scripts (`scripts/start-dev.cmd`, `scripts/stop-dev.cmd`) created.

## In Progress
- [ ] Phase 8: Running JUnit + Spring Boot integration tests (`mvn test`), Playwright browser/responsive tests, and live MySQL verification.

## Known Blockers / Pending Credentials
- MySQL `root` password needed to create/connect to `nutri_fact_analyser` database and run live backend against MySQL 8.
- `GEMINI_API_KEY` needed for live Gemini AI food recognition tests.
- `USDA_API_KEY` (defaults to `DEMO_KEY`).
