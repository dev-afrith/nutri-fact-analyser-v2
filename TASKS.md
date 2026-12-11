# Nutri Fact Analyser — Task Tracker

**Current Phase:** V4 Theme Correction & UI Refinement Complete

## Completed
- [x] **V4 Contrast & Theme Audit:** Ran `@axe-core/playwright` across all 11 routes in both Light and Dark themes (22 checks), identifying 36 contrast violations across 8 route-theme combinations.
- [x] **Root Causes Resolved:**
  - Global dark-mode form input styling (`input, select, textarea`) in `main.css` overriding `@tailwindcss/forms` white background.
  - Theme-aware CSS variables (`--bp-calories`, `--bp-alternatives`, `--bp-moderation`, `--bp-concern`, `--bp-input-*`, `--bp-on-surface-variant`) for WCAG 2.2 AA contrast in both Light and Dark themes.
  - Updated `explore.js` category badges to `*-on-*-container` tokens, replaced `text-light-outline` on readable text with `text-light-on-surface-variant dark:text-dark-on-surface-variant`, and tuned GSAP stagger timing (`0.92 -> 1`, `220ms`).
  - Dynamic Chart.js legend, tick, and grid colors in `analysis.js` and `alternatives.js`.
- [x] **Final Verification:**
  - `axe-core` WCAG `color-contrast` across all 22 route-theme combinations: **0 violations**.
  - `frontend` `npm run build`: Passed.
  - `backend` `mvn test`: **6 passed, 0 failed**.
  - `tests` `npx playwright test`: **7 passed, 0 failed** (including automated `axe-core` light/dark checks).

## Remaining Limitations
- SMTP email (`MAIL_*`) remains intentionally unconfigured.
- Gemini AI image recognition (`/api/scan/recognize`) uses `gemini-3.5-flash-lite` with `503` retry and Manual Search/Barcode/OCR fallback.
