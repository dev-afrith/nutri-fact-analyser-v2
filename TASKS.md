# Nutri Fact Analyser — Task Tracker

**Current Phase:** Visual Upgrade V2 Complete & Running

## Completed
- [x] Phase A–B (Image Repair): Audited broken/missing food images, created `frontend/public/images/foods/` (20 Wikimedia Commons food photos + 12 botanical SVG food illustrations), `fallbacks/food-placeholder.svg`, and centralized `frontend/src/utils/imageResolver.js` with `onerror` loop protection.
- [x] Phase C–E (3D & 15 Visual Effects):
  - Upgraded `landingHero.js` with sculpted `LatheGeometry`/`TubeGeometry` 3D Apple, Banana, Orange (citrus bump texture), Strawberry, and Avocado + floating botanical particles + pointer parallax.
  - Upgraded `hydrationBottle.js` with `LatheGeometry` contoured transparent bottle (`depthWrite: false`), vivid ocean-blue liquid column synchronized to persisted hydration, animated meniscus, rising bubbles, contact shadow, and SVG fallback.
  - Implemented GSAP ScrollTrigger reveals, 3D perspective card tilt, magnetic buttons, glassmorphism panels, animated botanical mesh gradients, shimmer skeletons, interactive image zoom, dynamic lighting, smooth page transitions, and dark mode polish.
- [x] Phase F–G (Verification):
  - `frontend` `npm run build` passed.
  - `backend` `mvn test` passed (6/6).
  - `tests` `npx playwright test` passed (7/7 across `360px`, `390px`, `768px`, `1440px`, reduced-motion, zero broken images, and full E2E flow).
  - Before/after screenshots captured and visually inspected (`hydrationBottle` glass transparency bug caught and fixed).

## Remaining Limitations
- SMTP email delivery (`MAIL_*`) intentionally left unconfigured.
- Gemini AI image recognition (`/api/scan/recognize`) uses `gemini-3.5-flash-lite` with 503 retry + Manual Search/Barcode/OCR fallback; Google's API returned transient 503 during earlier live upload test.
