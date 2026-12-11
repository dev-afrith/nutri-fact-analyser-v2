# Nutri Fact Analyser — Task Tracker

**Current Phase:** V5 Master Correction & UI Upgrade Complete & Running

## Completed
- [x] **Bug 1 & Bug 2 Root Causes Fixed:**
  - `imageResolver.js` now separates packaged/processed foods & beverages from natural foods (`packaged-placeholder.svg` fallback instead of raw ingredient photos like orange for Fanta Orange or almond for Almond Chocolate).
  - `ExternalFoodIntegrationService.java` ranks USDA results by query token overlap (preventing `"Coca-Cola"` from matching `"Minute Maid Lemonade"`), enriches branded/packaged USDA items with validated Open Food Facts product images (cached), and handles safe public HTTP->HTTPS redirects for URL scanning.
  - `scanner.js` & `AnalysisController.java` preserve submitted `imageUrl` and `isPackaged`/`brand` through confirmation and analysis, with `Scan Again` and `Search Manually` controls.
  - `NutritionCalculationService.java` returns `null` health score when core macronutrients or risk/benefit nutrients are missing, displaying `"Insufficient data to calculate a reliable score."` instead of `70/100`.
- [x] **Login & Registration Redesign (`login.js`):** Split-screen editorial botanical showcase (dominant Idli hero + overlapping Guava & Avocado accent cards) + glassmorphic auth card with icon inputs, password visibility toggle, official Google Sign-In, and mobile layout.
- [x] **Live API Verification:**
  - `GET /api/foods/search?q=Fanta` -> `FANTA, SODA, ORANGE` (`packaged=True`, real Fanta Open Food Facts image).
  - `GET /api/foods/search?q=Coca-Cola` -> `COCA-COLA, COLA` (`packaged=True`, real Coca-Cola Open Food Facts image).
  - `POST /api/scan/recognize-url` (Bing Coca-Cola URL) -> Live Gemini (`gemini-3.5-flash-lite`) returned `Coca-Cola Cherry`, `brand: Coca-Cola`, `isPackaged: true`.
- [x] **Final Verification:**
  - `frontend` `npm run build`: Passed in `3.58s`.
  - `backend` `mvn test`: **7 passed, 0 failed**.
  - `tests` `npx playwright test`: **9 passed, 0 failed** (`21.9s`), including `imageResolver` packaged-vs-natural tests and `axe-core` WCAG contrast checks (0 violations).

## Remaining Limitations
- SMTP email (`MAIL_*`) remains intentionally unconfigured.
