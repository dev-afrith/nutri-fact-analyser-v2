# Nutri Fact Analyser — Agent Rules & Conventions

## Scope & Restrictions
- Workspace: `D:\Afrith15\Nutri-Fact-Analyser` only.
- Read-only reference: `design/stitch/stitch_nutri_fact_analyser/` (never modify Stitch exports).
- Do not add excluded features (admin/doctor dashboards, social networking, followers, comments, messaging, meal planner, fitness tracker, calorie intake diary, expense tracker, medical report analysis, paid subscriptions, analysis sharing, OTP/2FA).

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JS (ES modules), Vite, local Tailwind CSS, Lucide Icons, Google Fonts (Plus Jakarta Sans, Instrument Sans, Red Hat Mono), Three.js, GSAP (+ ScrollTrigger), Chart.js, Tesseract.js, @zxing/library. No React/Angular/Vue/TypeScript.
- **Backend:** Java (21/24), Spring Boot 3, Spring MVC REST, Spring Data JPA, Hibernate ORM, Maven Wrapper (`mvnw.cmd`), Bean Validation, Spring Security (JWT + BCrypt).
- **Database:** MySQL 8 (`nutri_fact_analyser`) with Flyway migrations. Never use `create-drop` or `localStorage` for production data.
- **AI & Nutrition:** Gemini AI (backend-only, structured JSON, compressed images), USDA FoodData Central, Open Food Facts.

## AI Features

- Allowed: a nutrition coach, explainers, and swap suggestions.
- The coach (`src/utils/coach.js`) must stay deterministic: every sentence is derived from the user's own scans, water log and profile. No model call, no invented numbers, silence when a value is missing.
- Any model-backed feature (Gemini) lives in the backend only, never ships a key to the browser, and must degrade to the deterministic path when the key or the network is absent.
- Never phrase output as diagnosis or medical advice. "Does not fit this profile" is the ceiling.

## Coding Conventions
- Never expose API keys or secrets in frontend code or Git commits.
- Deterministic nutrition, BMI/BMR/TDEE, suitability, and alternative matching logic lives in Java services, not Gemini.
- Missing nutrient values remain `null` (unknown), never coerced to `0`.
- Always display data source (`Verified Data`, `Product Label`, `User-Confirmed OCR`, `AI Estimate`, `Data Unavailable`).
- Educational suitability only; never claim medical safety or diagnose diseases.
- Respect `prefers-reduced-motion`, WCAG contrast, keyboard navigation, and `tabular-nums`.
