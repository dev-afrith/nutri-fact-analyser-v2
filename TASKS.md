# Nutri Fact Analyser — Task Tracker

**Current Phase:** Live Integration Verified & Running

## Completed
- [x] `.env` updated with `DB_NAME=nutri_fact_analyser_v2` and a generated 64-char random `JWT_SECRET` (old `nutri_fact_analyser` database untouched).
- [x] MySQL 8.0.45 connected and Flyway migrations (`V1__init_schema.sql`, `V2__seed_indian_and_natural_foods.sql`) executed on `nutri_fact_analyser_v2`.
- [x] Google Sign-In (`/api/auth/google/config`, `/api/auth/google`, and Google Identity Services button on `login.js`) implemented and verified.
- [x] Live APIs verified: USDA FoodData Central (`quinoa` -> 5 items), Open Food Facts (`3017620422003` -> Nutella), Gemini model availability checked (`gemini-3.5-flash-lite` updated in `.env`, `.env.example`, `application.yml`; 503 retry added for transient high-demand spikes).
- [x] MySQL persistence verified across backend restart (`users`, `scan_records`, `hydration_entries`, `food_items`).
- [x] Full test suites passed: Backend `mvn test` (6/6 passed), Frontend `npm run build` (passed in 3.65s), Playwright E2E + responsive + 3D tests (7/7 passed across 390px, 768px, 1440px).

## Remaining Blockers / Notes
- **SMTP Email (`MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`):** Intentionally left unconfigured; `/api/auth/forgot-password` returns a clear configuration notice.
- **Gemini AI Image Recognition:** `gemini-3.5-flash-lite` responded `OK` on direct text check, while `/api/scan/recognize` encountered a transient `503` high-demand response from Google's API during testing (bounded retry + fallback to Manual Search / Barcode / OCR is active).
