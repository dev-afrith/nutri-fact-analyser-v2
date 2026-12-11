# Nutri Fact Analyser — Task Tracker

**Current Phase:** Global Food Search, Dynamic Image Retrieval & Data Accuracy Complete

## Completed
- [x] **V3 Flyway Migration (`V3__scan_images_and_beverage_seeds.sql`):** Added `scan_images` MySQL table (`MEDIUMBLOB`, token-indexed) and seeded `Plain Drinking Water`, `Mineral Water`, `Sparkling Water (Unsweetened)`, `Coconut Water`, `Vegetable Biryani`, and `Chicken Biryani`.
- [x] **Search Ranking, Deduplication & Water Classification:** `ExternalFoodIntegrationService.java` prioritizes unbranded generic foods over branded items, classifies `<= 5 kcal` plain/tap/mineral/sparkling water as `Water` (`0 kcal` first) vs caloric `Beverages`, and deduplicates identical USDA entries.
- [x] **Dynamic Image Retrieval & Caching:** Enriches packaged USDA results via Open Food Facts and arbitrary non-packaged foods (e.g. `Sushi`, `Water, tap`) via Wikipedia REST Summary API, cached in `ConcurrentHashMap`.
- [x] **Durable Scan Image Persistence & History Repair:** `POST /api/scan/recognize` and `POST /api/scan/recognize-url` persist compressed/retrieved bytes in `scan_images` and return `/api/scan-images/{token}` (zero ephemeral `blob:` URLs); `HistoryRepairRunner.java` safely repairs any legacy `blob:` or null `image_url` records in `scan_records`.
- [x] **Final Verification:**
  - `frontend` `npm run build`: Passed in `9.77s`.
  - `backend` `mvn test`: **7 passed, 0 failed**.
  - `tests` `npx playwright test`: **10 passed, 0 failed** (`30.2s`), including Water ranking, `axe-core` contrast (`0` violations), Login redesign, `imageResolver` separation, and full E2E flow.

## Remaining Limitations
- SMTP email (`MAIL_*`) remains intentionally unconfigured.


---

## Premium UI & Intelligent Output Refinement (Completed)

- [x] **Backend Health Score Breakdown & Serving Units** (`NutritionCalculationService.java`, `AnalysisController.java`)
  - Added `cup` (`240.0g`) and `bowl` (`250.0g`) serving unit conversions in `resolveServingGrams`.
  - Added `computeScoreBreakdown` returning `positive`, `negative`, `missing`, and `method` explanations, exposed via `/api/analysis` alongside `per100gNutrients`.
- [x] **Nutritional Analysis UI Upgrade** (`frontend/src/pages/analysis.js`)
  - Added fullscreen food image preview modal (`#fullscreen-img-btn`).
  - Added interactive `-` / `+` serving quantity stepper and unit selector (`g`, `ml`, `piece`, `cup`, `bowl`, `serving`) with `Per 100g` vs selected-serving comparison.
  - Added plain-English nutrient explanations (`NUTRIENT_GUIDE`), `"Data unavailable"` / `"Unknown"` null handling, Explainable Health Score breakdown (`+ Positive`, `− Concerns`, `Missing data`, `method`), and prominent Allergy & Personalized Suitability panel.
- [x] **Intelligent Food Search & Discovery** (`frontend/src/pages/explore.js`)
  - Added `#explore-autocomplete` dropdown with food thumbnails, category, brand, and kcal/100g preview.
  - Added `Recent:` (`nfa_recent_searches`) and `Popular:` curated food chips (`Plain Drinking Water`, `Banana`, `Idli`, `Vegetable Biryani`, `Guava`, `Fanta`, `Coca-Cola`).
- [x] **Home & Alternatives Refinements** (`frontend/src/pages/home.js`, `frontend/src/pages/alternatives.js`)
  - Removed social-media heart/like button from Recently Scanned Foods on Home and added `"Fluid balance"` context to Hydration target.
  - Added calorie and fibre delta comparisons (`+X kcal · +Yg fibre`) on Alternatives cards.
- [x] **Verification**
  - `mvn test`: **7 passed, 0 failed, 0 skipped** (`ApiIntegrationTest`: 1, `NutritionAndSuitabilityTest`: 6).
  - `npm run build` (`frontend/`): Built cleanly in `3.63s`.
  - `npx playwright test` (`tests/`): **10 passed, 0 failed** (`31.2s`).
  - Visual inspection in light and dark themes (`explore-autocomplete.png`, `analysis-light.png`, `analysis-dark.png`).


---

## Global Human-Designed UI & Photorealistic Visual Refinement (Completed)

- [x] **Authentic Editorial Food Photography** (`frontend/public/images/foods/`)
  - Replaced low-quality / mismatched local assets with verified natural photographs: `ragi.jpg` (prepared Tamil Nadu ragi koozh porridge on banana leaf), `curd.jpg` (plain curd on ceramic plate), `banana.jpg` (natural banana bunch), `apple.jpg` (fresh apples in woven basket), `chana.jpg` (chickpeas in ceramic bowl), and `water.jpg` (clear glass of drinking water).
- [x] **Photorealistic 3D Hydration Bottle & Food Models** (`hydrationBottle.js`, `landingHero.js`)
  - Upgraded `hydrationBottle.js` with `RoomEnvironment` IBL studio reflections, 64-segment borosilicate glass `LatheGeometry` (`transmission`, `ior: 1.5`, `thickness`), brushed steel collar, anodized Ocean-Blue cap, volumetric ticks, refractive water & meniscus, rising micro-bubbles, and soft radial contact shadow.
  - Upgraded `landingHero.js` with `RoomEnvironment` IBL reflections and high-res procedural skin textures (Apple mottled crimson-gold + lenticels, Banana speckled gradient, Orange citrus bump, Strawberry golden achenes + flat calyx leaves, Avocado pebbled skin + glossy pit).
- [x] **Brand Logo, Home Dashboard & Multicoloured Meshes** (`ui.js`, `AppShell.js`, `landing.js`, `home.js`, `main.css`)
  - Created unified `brandLogo` SVG mark across Landing, Desktop Sidebar, and Mobile Top Bar.
  - Removed unsupported decorative SVG rings and floating nutrient pills on Home; refined Daily Targets & BMI cards and page-specific multicoloured light/dark meshes and typography.
- [x] **Verification**
  - `npm run build` (`frontend/`): Built cleanly in `9.73s`.
  - `npx playwright test` (`tests/`): **10 passed, 0 failed**.
  - Multi-viewport visual inspection (`v8/` screenshots: Desktop Light/Dark, Tablet Dark, Mobile Light/Dark).
