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
