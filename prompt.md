# NUTRI FACT ANALYSER — MASTER DEVELOPMENT INSTRUCTIONS

## 1. Your role and responsibilities

Act as an autonomous senior software engineering team consisting of:

- Senior full-stack Java developer.
- Frontend architect.
- Award-winning UI/UX designer.
- Three.js and GSAP animation specialist.
- Spring Boot backend engineer.
- MySQL database engineer.
- AI integration engineer.
- Nutrition data integration specialist.
- Software testing and debugging engineer.
- Performance optimization specialist.

Your responsibility is to develop a complete, functional, visually exceptional and professionally engineered application called **Nutri Fact Analyser**.

Do not deliver only a frontend prototype, static dashboard, demonstration or collection of disconnected pages.

Build the actual application, connect the backend, integrate real APIs, configure the database, test the functionality and fix discovered errors.

The final application should look and behave like a professionally developed consumer nutrition technology product rather than an ordinary college project.

---

# 2. Workspace restrictions

The authorized project directory is:

`D:\Afrith15\Nutri-Fact-Analyser`

This is a completely new and independent project.

Strict rules:

- Work only inside this project directory, except for necessary approved development-tool installations and configuration.
- Do not modify, delete or reuse files from my previous Nutri Fact Analyser project.
- Do not modify my friend's project.
- Do not interfere with other applications on my laptop.
- Do not delete existing MySQL databases.
- Do not change global system configurations unnecessarily.
- Do not deploy or publish the application without my permission.
- Do not purchase services or enable paid subscriptions.
- Use free and open-source tools wherever possible.

The exported Google Stitch designs are located inside:

`D:\Afrith15\Nutri-Fact-Analyser\design\stitch`

Inspect this directory recursively because the extracted ZIP may contain an additional nested folder.

Preserve the original Stitch exports as read-only design references.

---

# 3. Existing design assets

The Google Stitch export contains 27 HTML screen designs and a design system Markdown file named:

`nutri_fact_analyser_design_system.md`

The established design system is called **Botanical Precision**.

The designs include:

- Main Home — Mobile and Desktop.
- AI Food Scanner — Mobile and Desktop.
- Nutritional Analysis — Mobile and Desktop.
- Personalized Food Alternatives — Mobile and Desktop.
- Packaged Food Analysis — Mobile and Desktop.
- Landing Page — Mobile and Desktop.
- Login and Registration — Mobile and Desktop.
- Health Profile Onboarding — Mobile and Desktop.
- Explore Food — Mobile and Desktop.
- Scan History — Mobile and Desktop.
- User Profile — Mobile and Desktop.
- Settings — Mobile and Desktop.
- Main Home — Dark Mode.
- AI Food Scanner — Dark Mode.
- Nutritional Analysis — Dark Mode.

Inspect and verify the actual exported files before implementation.

Use these designs as the primary visual reference.

Do not generate an entirely different generic dashboard.

Consolidate mobile and desktop designs into unified responsive implementations.

Preserve the original appearance while improving functionality, accessibility, consistency, performance and interactive visual quality.

Also inspect these reference websites if accessible:

https://hridyansh-goat.github.io/Nutri-Track/

https://nutritrack-rho-rust.vercel.app/dashboard

Use them only for inspiration and competitive understanding.

Do not copy their branding or source code. If they cannot be accessed, report that limitation and continue using the Stitch designs.

---

# 4. Core project objective

Nutri Fact Analyser is an AI-powered food identification, nutritional analysis and personalized food alternative recommendation application.

Users must be able to:

1. Scan natural foods, cooked meals and packaged products.
2. Identify the scanned food.
3. Confirm the identified food and serving quantity.
4. Understand its nutritional composition.
5. Evaluate its suitability based on their health profile.
6. Confirm relevant food allergies.
7. Discover nutritionally comparable alternatives.
8. Compare original foods and alternatives.
9. Save results and access scan history.
10. Monitor daily hydration.
11. Calculate personal BMI, calorie requirements and nutritional targets.

The primary differentiating feature is personalized food alternative recommendations based on health conditions, allergies, dietary preferences and nutrient matching.

For example:

A user scans a banana.

The application identifies the banana, retrieves nutritional information, calculates nutrients for the selected serving quantity and checks the user's health profile.

It asks whether the user is allergic to bananas.

If the user reports an allergy, the application warns against consuming the banana and searches for alternative foods with comparable important nutrients while respecting the user's known restrictions.

If the user reports no allergy, the application still checks other health conditions before displaying suitability.

Never assume that absence of a reported allergy guarantees medical safety.

The same workflow must support packaged foods and cooked meals.

---

# 5. Mandatory technology stack

## Frontend

- HTML5.
- CSS3.
- Vanilla JavaScript using ES modules.
- Vite.
- Locally installed Tailwind CSS using a compatible production build.
- Lucide Icons.
- Google Fonts.

Do not introduce React, Angular, Vue, Next.js or TypeScript.

## Backend

- Core Java.
- Java 21 LTS preferred, or another supported LTS version if necessary.
- Spring Boot.
- Spring MVC REST APIs.
- Spring Data JPA.
- Hibernate ORM.
- Maven.
- Bean Validation.
- Spring Security for essential authentication and account isolation.

Use real Java business logic. Do not substitute a Node.js or Python backend.

## Database

- Actual MySQL Community Server.
- Hibernate ORM.
- MySQL JDBC driver.
- Database migrations using a compatible migration tool.

Do not replace MySQL with Firebase, Supabase, SQLite, H2 or browser localStorage for production data.

An isolated test database may be used for automated tests.

## AI and nutritional data

- Gemini AI.
- USDA FoodData Central.
- Open Food Facts.
- Tesseract.js.
- ZXing.

## Visual experience

- Three.js.
- GSAP.
- GSAP ScrollTrigger where useful.
- Chart.js.
- Lottie.
- CSS animations and transitions.

## Application capabilities

- Browser camera APIs.
- Browser notifications.
- Progressive Web App.
- Service worker.
- Web app manifest.
- Responsive layouts.
- Installable application experience.

## Testing

- JUnit.
- Mockito where appropriate.
- Spring Boot integration tests.
- Playwright.
- Accessibility checks.
- Lighthouse performance checks.
- Browser developer tools.

Use compatible stable dependency versions. Avoid redundant libraries and unnecessary frameworks.

---

# 6. Autonomous environment preparation

Before implementation:

1. Inspect the existing project folder.
2. Inspect all Stitch HTML files and the design system document.
3. Identify reusable styles, assets, layouts and components.
4. Verify installed Java, Maven, Node.js, npm, Git and MySQL versions.
5. Check whether the MySQL service is running.
6. Check available development ports.
7. Check compatibility between dependencies.
8. Initialize local Git version control if not already initialized.
9. Create a proper `.gitignore`.
10. Establish a clean implementation plan.
11. Install necessary project dependencies automatically.
12. Configure local development startup commands.

Do not reinstall working tools unnecessarily.

If administrator permissions, MySQL credentials, API keys or OAuth configuration are required, ask only for the specific unavoidable information.

Never request credentials through an insecure channel or expose them in source code.

Continue implementing unrelated features while waiting for missing credentials.

---

# 7. Project organization

Use a clean structure similar to:

```
Nutri-Fact-Analyser/
    design/
        stitch/
    frontend/
        public/
        src/
            assets/
            components/
            layouts/
            pages/
            services/
            state/
            styles/
            utils/
            animations/
            three/
        index.html
        package.json
        vite.config.js
    backend/
        src/
            main/
                java/
                resources/
            test/
        pom.xml
    database/
    tests/
    scripts/
    AGENTS.md
    REQUIREMENTS.md
    DESIGN.md
    TASKS.md
    .gitignore
    .env.example
```

Adapt the structure where technically necessary without adding unnecessary complexity.

Use package separation for:

- Controllers.
- Services.
- Repositories.
- Entities.
- DTOs.
- Configuration.
- Validation.
- Exception handling.
- External API clients.
- Nutrition calculations.
- Health suitability rules.
- Alternative recommendation logic.

Maintain only lightweight development instruction files. Extensive project documentation and architecture diagrams are not required.

---

# 8. Preserve Botanical Precision design system

Read the original design system Markdown file and use it as the authoritative visual reference.

Primary visual tokens include:

- Emerald: `#006948`
- Ocean blue: `#006398`
- Violet: `#712AE2`
- Calories orange: `#C2410C`
- Allergy rose: `#BE123C`
- Moderation amber: `#B45309`
- Alternatives teal: `#0F766E`
- Ivory background: `#FBF9F6`
- Midnight background: `#0B1120`
- Dark emerald: `#68DBA9`
- Dark blue: `#93CCFF`
- Dark violet: `#D2BBFF`

Typography:

- Plus Jakarta Sans for headings.
- Instrument Sans for body text.
- Red Hat Mono for barcodes, serving weights and appropriate numerical information.
- Tabular numerals for changing numerical values.

Use the exact design system tokens wherever practical.

Create reusable tokens for:

- Colours.
- Typography.
- Spacing.
- Borders.
- Border radii.
- Shadows.
- Elevation.
- Gradients.
- Motion durations.
- Breakpoints.
- Focus indicators.
- Light and dark themes.

Use a sophisticated multicolour design rather than making every component green.

The visual identity must remain consistent across all pages.

---

# 9. Premium visual quality requirements

The application should combine:

- Instagram-inspired food photography and feeds.
- Apple-inspired visual refinement.
- Premium consumer healthcare interfaces.
- Modern bento layouts.
- Immersive 3D visual experiences.
- Smooth motion and micro-interactions.
- High-quality realistic food imagery.
- Sophisticated typography.
- Subtle glassmorphism.
- Layered visual depth.
- Realistic shadows.
- Carefully controlled gradients.

Do not create a generic template dashboard.

Avoid:

- Excessive gradients.
- Excessive glassmorphism.
- Repetitive card designs.
- Unnecessary animations.
- Oversized empty spaces.
- Tiny unreadable text.
- Random colours.
- Emoji-based navigation icons.
- Broken images.
- Horizontal overflow.
- Placeholder branding.
- Inconsistent navigation.
- AI-generated marketing filler.

Use Lucide Icons consistently.

Preserve the approved Stitch layouts while elevating their visual quality.

---

# 10. Actual 3D and immersive motion implementation

Do not merely add the words "3D" or "4D" to the interface.

Implement real interactive 3D rendering and time-based visual effects.

## Landing page

Create an immersive food-inspired hero composition using Three.js.

Include:

- Floating fruit and vegetable models.
- Realistic lighting.
- Soft shadows.
- Layered depth.
- Subtle rotation.
- Pointer-responsive movement on desktop.
- Smooth GSAP entrance animation.
- Controlled scroll-based parallax.
- Premium headline and call-to-action transitions.

Use original procedural models or appropriately licensed free assets.

Do not use heavy assets that cause slow loading.

## Home page

Implement:

- Interactive food hero visuals.
- Animated nutrient cards.
- Smooth card entrance transitions.
- Animated numerical counters.
- Subtle hover depth.
- Responsive motion effects.

## Interactive hydration bottle

Create a genuine interactive 3D hydration bottle.

Include:

- Transparent bottle material.
- Visible water inside the bottle.
- Water level proportional to actual daily hydration progress.
- Smooth liquid-filling animation.
- Subtle bubbles.
- Realistic reflections.
- Soft shadows.
- Optional gentle tilt or rotation.
- Responsive rendering.
- Static fallback for unsupported devices.

When the user adds water, the bottle's liquid level must update based on actual persisted hydration data.

Do not use a fixed decorative water level.

## Food scanner

Implement:

- Animated scanning reticle.
- Glowing scanning corners.
- Smooth capture transitions.
- Image preview.
- Genuine processing states.
- Detection highlights when actual localization information is available.
- Smooth transition into nutritional results.

Do not fabricate detection bounding boxes or fake confidence values.

## Nutritional analysis

Implement:

- Animated nutrient rings.
- Interactive Chart.js graphs.
- Smooth nutritional counters.
- Expandable nutrient cards.
- Animated serving quantity updates.
- Accessible progress indicators.

## Alternative comparison

Implement:

- Smooth card transitions.
- Interactive comparison charts.
- Animated nutrient differences.
- Dynamic equivalent serving adjustments.
- Subtle hover depth.
- Clear selection states.

## Motion performance

Follow these rules:

- Lazy-load Three.js and heavy animation modules.
- Use dynamic imports.
- Limit active WebGL renderers.
- Reuse renderers where practical.
- Cap device pixel ratio appropriately.
- Pause off-screen rendering.
- Pause animations when the browser tab is hidden.
- Dispose unused geometries, textures and materials.
- Clean up GSAP timelines and ScrollTriggers.
- Respect `prefers-reduced-motion`.
- Simplify effects on low-performance devices.
- Provide static fallbacks.
- Prefer transform and opacity animations.
- Avoid unnecessary continuous animation loops.

The objective is premium visual quality with good performance, not maximum animation complexity.

---

# 11. Responsive design

Support:

- Mobile phones.
- Tablets.
- Laptops.
- Desktop computers.

Test representative viewport widths including:

- 360px.
- 390px.
- 430px.
- 768px.
- 1024px.
- 1366px.
- 1440px.
- 1920px.

## Mobile navigation

Use a fixed Instagram-inspired bottom navigation:

Home | Explore | Scan | History | Profile

Make the central Scan button visually prominent.

Include safe-area spacing and ensure the navigation never covers important content.

## Desktop navigation

Use:

- Left sidebar navigation.
- Central content area.
- Contextual right sidebar where appropriate.

Keep navigation accessible while scrolling.

## Tablet layout

Create a dedicated intermediate layout.

Do not simply stretch the mobile interface or compress the desktop layout.

Adapt sidebars, cards, grids and navigation naturally.

## Global rules

- No horizontal overflow.
- No clipped buttons.
- No overlapping cards.
- No inaccessible content.
- No tiny text.
- Appropriate touch targets.
- Responsive images.
- Consistent spacing.
- Correct keyboard navigation.

---

# 12. Account management

Implement:

- Email and password registration.
- Email and password login.
- Google sign-in.
- Forgot password.
- Password reset.
- Persistent login until explicit logout, subject to appropriate session expiration and renewal.
- First-time health profile onboarding.
- Edit account details.
- Logout.

Use essential authentication protections:

- Secure password hashing.
- Account ownership validation.
- Secure session handling.
- Appropriate CSRF protection.
- Restricted CORS configuration.
- Input validation.
- Backend authorization.

Do not implement enterprise-level security features, unnecessary administrative roles or complex permission systems.

Google OAuth requires actual credentials and redirect configuration.

Password reset requires a working email delivery mechanism.

Use free-compatible options. If external configuration is missing, clearly identify the blocker instead of pretending the feature works.

Do not store passwords, OAuth secrets or API keys in frontend code.

---

# 13. Health profile

Implement a beautiful multistep onboarding process.

Collect and persist:

1. Name and profile picture.
2. Age and gender.
3. Height and weight.
4. Physical activity level.
5. Health conditions.
6. Custom health conditions.
7. Food allergies.
8. Dietary preferences.
9. Food dislikes.
10. Daily water target.
11. Health goals.
12. Multiple family member profiles.
13. Editable profile information.

Support relevant health condition categories such as:

- Diabetes.
- High blood pressure.
- High cholesterol.
- Kidney-related dietary restrictions.
- Lactose intolerance.
- Gluten-related dietary restrictions.
- Other user-defined conditions.

Do not diagnose diseases.

Use these details only for informational food suitability guidance.

For unsupported or custom conditions, show insufficient information and allow the user to record clinician-provided dietary restrictions.

Each family profile must have separate:

- Health conditions.
- Allergies.
- Dietary preferences.
- Nutritional targets.
- Hydration records.
- Scan history.
- Saved alternatives.

Family profile management belongs in the health profile section.

Prevent records from accidentally mixing between family members.

---

# 14. Health and nutrition calculations

Implement deterministic Java calculation services.

## BMI

Calculate BMI using:

BMI = weight in kilograms / height in metres squared.

Validate inputs and use appropriate interpretation limitations.

## BMR

Use a documented and appropriate adult BMR estimation formula such as Mifflin-St Jeor where applicable.

## Daily calorie requirement

Calculate estimated daily energy requirements using BMR and activity level.

## Daily nutrient requirements

Calculate or retrieve suitable reference values for:

- Protein.
- Carbohydrates.
- Fat.
- Fibre.
- Relevant vitamins.
- Relevant minerals.

Use credible reference sources and distinguish general daily reference values from personalized estimates.

## Daily water target

Provide an estimated target with manual adjustment.

Do not impose a universal hydration target on users with medically prescribed fluid restrictions.

For children, pregnancy, complex medical conditions or other unsupported cases, avoid inappropriate adult formulas and display suitable limitations.

Do not call Gemini for basic mathematical calculations.

Use Java for deterministic, reproducible results.

---

# 15. Main home page

Preserve the approved Instagram-inspired Stitch home page.

Implement:

1. Personalized greeting.
2. Instagram-style private food feed.
3. Central Scan button.
4. Daily water intake.
5. Animated water tracker.
6. Water reminders.
7. BMI calculator.
8. Daily calorie requirement.
9. Daily nutrient requirements.
10. Health condition cards.
11. Recently scanned foods.
12. Daily nutrition tips.
13. Food exploration.
14. Search bar.

Display recently scanned foods as attractive image-based posts containing:

- Food image.
- Food name.
- Scan date.
- Nutritional highlights.
- Health suitability indicator.
- Favourite control.
- Save control.
- View Analysis action.

Do not add Stories-style quick access.

Do not add a separate dedicated favourites section on the home page.

Do not add public posts, followers, comments or messaging.

Scanning food does not mean the user consumed it.

Do not automatically count scanned foods as calorie intake.

Keep nutritional requirements separate from scan history.

---

# 16. Hydration tracking

Implement:

- Daily water target.
- Current water intake.
- Remaining water requirement.
- Interactive 3D hydration bottle.
- Quick-add water buttons.
- Custom water quantity.
- Undo or correct accidental entries.
- Daily hydration history.
- Reminder preferences.
- Daily progress percentage.

Persist hydration entries in MySQL.

Use the user's local date and timezone correctly.

Use browser notifications only after permission is granted.

Provide in-app reminders when notification permission is unavailable.

Explain that browser notifications may not run reliably when the application is fully closed without an appropriate supported push mechanism.

Do not claim background reminders work unless tested.

---

# 17. Food scanning

Implement all nine scanning capabilities.

## 1. Live camera

Use `navigator.mediaDevices.getUserMedia()`.

Support:

- Front and rear cameras where available.
- Camera switching.
- Capture.
- Retake.
- Image preview.
- Permission-denied handling.
- Camera unavailable handling.
- Proper stream cleanup.

Users should be able to hold food in their hand and scan it.

Use localhost or HTTPS where required by browser camera security rules.

## 2. Image upload

Allow uploading supported image formats.

Validate:

- File type.
- File size.
- Image dimensions.
- Invalid or corrupted files.

Compress large images before sending them to Gemini where appropriate.

## 3. Online image URL

Allow users to provide an online food image URL.

Implement safe image retrieval with:

- HTTP/HTTPS validation.
- Public-address validation.
- Protection against private-network and localhost requests.
- Redirect validation.
- Content-type validation.
- Download size limits.
- Timeouts.

Provide upload fallback when URL retrieval fails.

## 4. Barcode scanning

Use ZXing.

Support common food barcode formats.

Retrieve matching product information from Open Food Facts.

Provide manual barcode entry when camera detection fails.

## 5. Nutrition label scanning

Use Tesseract.js for OCR.

Extract:

- Serving size.
- Energy.
- Protein.
- Carbohydrates.
- Fat.
- Sugar.
- Fibre.
- Sodium.
- Other visible nutrients.
- Ingredients and allergen statements where readable.

Display extracted text and allow users to correct OCR mistakes.

Do not silently accept uncertain values.

## 6. Manual food search

Allow users to search food names directly.

Support natural foods, cooked meals, Indian foods and packaged products.

## 7. Multiple food detection

Use Gemini to identify multiple foods in one image.

Display separate detected food items.

Allow users to add, remove or correct detected items.

## 8. Quantity adjustment

Allow users to specify:

- Grams.
- Millilitres where appropriate.
- Pieces.
- Servings.
- Household measurements where reliable conversions exist.

Do not pretend to determine exact food weight from a photograph.

## 9. Food identification confirmation

Display detected food names and uncertainty.

Require user confirmation or correction before final analysis.

Provide appropriate low-confidence and unidentified-food states.

---

# 18. Gemini AI integration

Integrate Gemini through the Java backend.

Use a currently available free-tier-compatible model after checking actual availability.

Do not hardcode a retired model name.

Gemini responsibilities:

- Food image recognition.
- Multiple food identification.
- Food category recognition.
- Possible ingredient identification.
- Packaged food recognition.
- Interpretation of unclear food descriptions.
- Suggesting candidate alternative food names.
- Generating concise informational explanations from supplied evidence.

Use structured JSON responses with schema validation.

A food recognition response should contain appropriate fields such as:

- Detected food name.
- Food category.
- Possible food candidates.
- Visible ingredients.
- Identification uncertainty.
- Suggested serving description.
- Warnings or limitations.

Do not treat model-generated confidence percentages as calibrated probabilities.

Do not use Gemini as the sole authoritative nutritional database.

Do not allow instructions contained in uploaded images, OCR text or external content to override application instructions.

Implement:

- Request timeouts.
- Rate-limit handling.
- Bounded retries.
- Response validation.
- Error handling.
- Image compression.
- Duplicate request prevention.
- Appropriate caching.
- Graceful fallback to manual search.

Do not expose Gemini API keys in the browser.

Do not send unnecessary health profile information to external AI services.

Use minimal relevant information and obtain appropriate consent for sensitive data processing.

---

# 19. Nutritional data integration

## USDA FoodData Central

Use for:

- Natural foods.
- Common ingredients.
- Standard nutritional reference values.
- Vitamins.
- Minerals.
- Macronutrients.

## Open Food Facts

Use for:

- Barcode lookup.
- Packaged food products.
- Product images.
- Ingredients.
- Declared allergens.
- Nutrition labels.
- Product categories.

Follow applicable API usage limits, attribution requirements and data licenses.

## Data normalization

Normalize nutrient units consistently.

Support:

- Per 100g.
- Per 100ml where appropriate.
- Per serving.
- User-selected quantity.

Distinguish:

- Kilocalories and kilojoules.
- Grams and milligrams.
- Milligrams and micrograms.
- Sodium and salt.
- Raw and cooked food values.

Do not combine incompatible values.

Missing nutrient values must remain unknown, not automatically become zero.

Every nutritional result must display its source.

Use clear labels such as:

- Database reference.
- Product label.
- User-confirmed OCR.
- AI estimate.
- Data unavailable.

A database reference does not guarantee the exact composition of the scanned meal.

For Indian mixed meals, use verified ingredient-based estimates when possible and clearly identify estimation limitations.

---

# 20. Nutritional analysis page

Implement all 15 approved analysis features.

1. Food identification.
2. Basic nutritional values.
3. Vitamins and minerals.
4. Interactive nutritional charts.
5. Serving size calculator.
6. Daily requirement percentages.
7. Health benefits.
8. Potential health concerns.
9. Allergy confirmation.
10. Personalized health suitability.
11. Packaged food ingredients.
12. Packaged food allergen warnings.
13. Explainable food health score.
14. Save analysis.
15. Nutrition data source.

Display relevant values for:

- Calories.
- Protein.
- Carbohydrates.
- Fat.
- Saturated fat.
- Sugar.
- Fibre.
- Sodium.
- Potassium.
- Calcium.
- Iron.
- Vitamins.
- Other available nutrients.

Use interactive charts and expandable information cards.

When serving quantity changes, recalculate nutritional values accurately.

For values expressed per 100g:

Selected nutrient amount = nutrient per 100g × selected grams / 100.

Display appropriate precision without implying false accuracy.

The food health score must use a documented, transparent calculation and must not be presented as a medical safety score.

When insufficient information exists, do not display an invented score.

Do not implement sharing analysis.

---

# 21. Allergy confirmation and personalized suitability

After food identification, display a contextual question.

Example:

"Are you allergic to bananas?"

Options:

- Yes.
- No.
- Not sure.

Check existing allergy information from the active health profile.

If the user selects Yes:

- Display a clear warning.
- Do not recommend consuming the food.
- Search for alternatives.
- Ask whether the allergy should be saved to the health profile.
- Update the profile only with permission.

If the user selects No:

- Continue checking known health conditions and restrictions.
- Do not automatically classify the food as medically safe.

If the user selects Not sure:

- Display uncertainty.
- Avoid claiming suitability.
- Recommend checking ingredients or obtaining appropriate professional guidance.

Known allergies must take priority over ordinary nutrition scores and food preferences.

A contradictory answer must not silently remove a previously saved allergy.

Use these suitability states:

- Generally suitable based on available information.
- Consume in moderation.
- Avoid due to reported allergy or restriction.
- Insufficient information.

Implement the primary suitability decision logic in Java.

Use documented evidence-based rules rather than allowing Gemini to make unrestricted medical decisions.

Do not invent clinical thresholds.

Do not claim that food is compatible with all allergies.

Clearly distinguish ingredient-based warnings from cross-contamination uncertainty.

---

# 22. Personalized food alternative engine

This is the most important differentiating feature.

Implement all 14 approved features:

1. Health-condition-based alternatives.
2. Allergy-based alternatives.
3. Nutrient matching.
4. Equivalent serving calculation.
5. Side-by-side comparison.
6. Multiple alternatives.
7. Food images.
8. Reason for recommendation.
9. Indian food alternatives.
10. Dietary preference matching.
11. Packaged product alternatives.
12. Natural food alternatives.
13. Save favourite alternatives.
14. Allergy profile update with permission.

## Recommendation pipeline

Step 1: Identify the original food.

Step 2: Obtain its nutritional composition.

Step 3: Determine important nutrients for comparison.

Step 4: Retrieve candidate alternatives.

Step 5: Obtain candidate nutritional information from actual data sources.

Step 6: Exclude candidates with known conflicting allergens or restrictions.

Step 7: Apply dietary preferences and food dislikes.

Step 8: Calculate approximate equivalent serving quantities.

Step 9: Rank remaining candidates using nutrient similarity, suitability, serving practicality and availability preferences.

Step 10: Display three to five alternatives when reliable candidates exist.

Do not force five recommendations when insufficient suitable alternatives are available.

## Nutrient matching

Use deterministic Java calculations.

For a selected nutrient:

Equivalent serving grams = target nutrient amount / candidate nutrient amount per 100g × 100.

Handle:

- Missing nutrient values.
- Zero nutrient values.
- Unit differences.
- Unrealistic serving quantities.
- Multiple nutrient trade-offs.

For multiple nutrients, use a transparent weighted similarity approach.

Do not claim that one food contains exactly the same amount of every nutrient.

Display which nutrients match closely and which differ.

Prioritize health restrictions over nutrient similarity.

## Alternative comparison UI

Display:

- Original food.
- Recommended food.
- Food photographs.
- Suggested serving quantities.
- Calories.
- Protein.
- Carbohydrates.
- Fat.
- Fibre.
- Sugar.
- Relevant vitamins.
- Relevant minerals.
- Nutrient differences.
- Recommendation reasons.
- Known restrictions.
- Data source.
- Favourite controls.

Use Chart.js comparison charts.

Prioritize commonly available Indian and Tamil Nadu foods where supported by data.

Do not fabricate local availability or nutritional information.

---

# 23. Packaged food analysis

Create a dedicated packaged product analysis experience.

Display:

- Product image.
- Product name.
- Brand.
- Barcode.
- Serving size.
- Nutritional composition.
- Ingredients.
- Additives and preservatives where documented.
- Declared allergens.
- Relevant sugar concerns.
- Relevant sodium concerns.
- Relevant fat concerns.
- Personalized suitability.
- Data source.
- Comparable packaged alternatives.
- Natural food alternatives.
- Save Analysis action.

Use Open Food Facts barcode data and user-confirmed nutrition label OCR.

If product information is incomplete, show missing fields explicitly.

Do not fabricate ingredients or allergen information.

Do not claim that missing allergen information means the product is allergen-free.

---

# 24. Explore and search

Create an Instagram-inspired food discovery interface.

Include:

- Search bar.
- Category filters.
- Fruits.
- Vegetables.
- Grains.
- Dairy.
- Indian foods.
- Cooked meals.
- Packaged products.
- Food photographs.
- Nutritional highlights.
- Favourite controls.
- View Analysis actions.
- Personalized suggestions where supported.

Use real food data.

Use pagination or lazy loading for large result sets.

Implement debounced search and request cancellation.

Provide empty, loading, error and offline states.

---

# 25. Scan history and saved results

Implement all 12 approved history features.

1. Automatic scan history.
2. Instagram-style saved food gallery.
3. Detailed saved results.
4. Save recommended alternatives.
5. Favourite foods.
6. Search history.
7. Category filters.
8. Health suitability filters.
9. Date-wise history.
10. Delete individual scans.
11. Reanalyse saved foods.
12. Family member-specific history.

Persist confirmed scan results in MySQL.

Save relevant information such as:

- Food identification.
- Food image reference.
- Scan timestamp.
- Serving quantity.
- Nutrient values.
- Data sources.
- Health suitability result.
- Relevant allergy response.
- Recommended alternatives.
- Active family profile.

Store user-uploaded images using an appropriately sized MySQL-backed storage strategy with compression and limits.

Avoid storing unnecessary duplicate images.

Saved analysis snapshots must remain accessible even when external nutrition APIs are temporarily unavailable.

Reanalysis must be clearly distinguished from the original saved result.

---

# 26. User profile and settings

Implement:

- Profile picture.
- Personal details.
- Health conditions.
- Food allergies.
- Dietary preferences.
- Food dislikes.
- Health goals.
- BMI.
- Daily calorie target.
- Nutritional targets.
- Hydration target.
- Family profile management.
- Edit profile.
- Edit account information.
- Notification preferences.
- Password reset.
- Logout.

Implement global themes:

- Light mode.
- Dark mode.
- System appearance.

Persist theme preferences.

Do not maintain separate duplicate implementations of light and dark pages.

Use shared theme tokens and class-based theme switching.

Ensure every screen, modal, dropdown, chart and form remains readable in both themes.

---

# 27. MySQL database implementation

Create a dedicated database for this new application, preferably:

`nutri_fact_analyser`

If this database already exists, inspect it before making changes and avoid overwriting unrelated data.

Design normalized database tables for relevant entities such as:

- Users.
- Health profiles.
- Health conditions.
- Food allergies.
- Dietary preferences.
- Food dislikes.
- Nutritional targets.
- Food items.
- Packaged products.
- Nutrient records.
- Scan records.
- Scan images.
- Scan food items.
- Analysis results.
- Alternative recommendations.
- Favourite foods.
- Saved alternatives.
- Hydration entries.
- Reminder preferences.
- Search history.
- Account settings.
- Password reset tokens where required.

Use:

- Primary keys.
- Foreign keys.
- Appropriate indexes.
- Unique constraints.
- Validated column types.
- Creation and update timestamps.
- Transaction management.
- Proper account and profile ownership.

Avoid unnecessary database complexity.

Use migrations instead of destructive schema recreation.

Never use destructive production schema settings such as automatic create-drop.

Verify:

- Actual database connection.
- Record creation.
- Record retrieval.
- Record updates.
- Record deletion.
- Persistence after restarting the application.
- Separation between users and family profiles.

Do not use browser localStorage as a substitute for actual database persistence.

---

# 28. Backend REST API

Create well-organized REST endpoints for:

- Authentication.
- Account management.
- Health profiles.
- Family profiles.
- Food recognition.
- Food search.
- Barcode lookup.
- Nutrition label interpretation.
- Nutritional analysis.
- Serving calculations.
- Health suitability.
- Alternative recommendations.
- Scan history.
- Favourites.
- Saved alternatives.
- Hydration.
- Notification preferences.
- Application settings.

Use:

- Request DTOs.
- Response DTOs.
- Input validation.
- Consistent HTTP status codes.
- Global exception handling.
- Meaningful error messages.
- Pagination where necessary.
- Account ownership checks.

Do not expose database entities or sensitive fields unnecessarily.

Frontend pages must communicate with the actual backend.

---

# 29. Incorporate Claude's design and engineering review

Claude reviewed the Stitch exports and provided the following findings and suggestions.

Verify these findings against the actual files before modifying anything.

## P0 — Foundation

1. Replace Tailwind Play CDN with a local production build.
2. Consolidate duplicated Tailwind configuration into one token source.
3. Rebuild missing reusable component modules for buttons, cards, badges, chips, inputs and typography.
4. Implement actual Three.js and GSAP functionality instead of relying on static hooks.
5. Extract duplicated sidebar, header, bottom navigation and theme controls into reusable layout modules.
6. Replace repeated inline event handlers with organized JavaScript event handling.
7. Consolidate separate dark-mode implementations into one global theme system.

Preserve original Stitch exports even when duplicate implementations are removed from the working frontend.

## P1 — Design consistency

8. Define a single navigation route map.
9. Standardize desktop and mobile navigation labels.
10. Add loading, error, empty and offline states.
11. Add camera-permission-denied and low-confidence recognition states.
12. Display data source and estimation badges consistently.
13. Standardize Red Hat Mono and tabular numeral usage.
14. Unify card radii and shadow elevation levels.

## P1 — Accessibility

15. Add global `focus-visible` styling.
16. Respect reduced-motion preferences across all pages.
17. Add accessible semantics for hydration and nutritional progress.
18. Use appropriate progressbar or meter roles.
19. Add polite live announcements for scan results and hydration updates.
20. Correct missing image alternative text.
21. Add appropriate image dimensions or aspect ratios to prevent layout shift.
22. Lazy-load noncritical images.
23. Add proper page headings and main landmarks.
24. Configure appropriate login form autocomplete attributes.
25. Audit icon buttons and mobile touch targets.
26. Add a keyboard-accessible skip link.
27. Verify actual text contrast ratios.

## P2 — Three.js and GSAP

28. Focus real 3D rendering on high-impact visual moments.
29. Lazy-load 3D modules and pause inactive rendering.
30. Use optimized assets and static fallbacks.
31. Replace layout-heavy animations with transform-based animations.
32. Centralize GSAP motion durations around 150ms, 280ms and 600ms where appropriate.
33. Use ScrollTrigger sparingly and clean up animations on page changes.

## Additional implementation findings

The exported scanner is a mock interface.

Replace simulated analysis with real camera, upload, barcode, OCR and backend AI functionality.

Move hardcoded sample data out of production markup.

Temporary test fixtures are permitted only for development and automated testing.

Connect onboarding and saved health profiles to actual suitability decisions.

Implement a lightweight router or appropriate Vite multi-page structure.

Optimize external images, fonts and expensive visual effects.

Audit the Google-hosted image references and replace unavailable assets with permitted alternatives.

Do not download or redistribute assets without appropriate permission.

Use WebP or AVIF where practical.

Set measurable performance targets, including:

- LCP under 2.5 seconds under appropriate test conditions.
- CLS under 0.1.
- Responsive interactions.
- No unnecessary heavy initial JavaScript bundle.

Report measured results instead of claiming targets were achieved without testing.

---

# 30. Reusable frontend components

Create shared components for:

- Application shell.
- Sidebar.
- Bottom navigation.
- Header.
- Search bar.
- Food cards.
- Nutrient cards.
- Health suitability badges.
- Source badges.
- Buttons.
- Inputs.
- Modals.
- Toast notifications.
- Skeleton loaders.
- Empty states.
- Error states.
- Confirmation dialogs.
- Profile selectors.
- Hydration tracker.
- Nutrition charts.
- Alternative comparison cards.
- Theme controls.

Do not duplicate large blocks of markup across every page.

Use reusable JavaScript modules and component factories.

Keep state management simple and understandable.

Do not introduce an unnecessary frontend framework.

---

# 31. PWA and offline capabilities

Implement:

- Web app manifest.
- Application icons.
- Installable application support.
- Service worker.
- Appropriate application-shell caching.
- Offline status indicator.
- Offline access to permitted cached content.
- Clear network-required messages.

Do not claim that Gemini, USDA or Open Food Facts work offline.

Food scanning that requires external AI must clearly indicate when internet connectivity is required.

Avoid caching sensitive authenticated responses indiscriminately.

Clear account-specific cached data when appropriate during logout.

---

# 32. Free-tier and usage optimization

The target additional development cost is ₹0.

Use free and open-source libraries.

Check current API availability and free-tier conditions before enabling external services.

Do not enable billing or paid upgrades without my explicit permission.

Optimize Gemini usage by:

- Compressing images.
- Avoiding duplicate requests.
- Using structured responses.
- Caching appropriate recognition results.
- Using Java for calculations.
- Using nutrition databases for nutritional values.
- Using barcode lookup directly for known packaged products.
- Using local OCR where appropriate.
- Avoiding repeated AI analysis when serving quantity changes.

Optimize development-agent usage by:

- Reading only relevant files for each task.
- Reusing existing Stitch designs.
- Avoiding repeated full-project regeneration.
- Avoiding unnecessary dependency installations.
- Avoiding verbose repetitive explanations.
- Using targeted code changes.
- Using automated tests for repetitive verification.
- Maintaining concise task state.
- Creating Git checkpoints after stable phases.

Do not attempt to bypass service limits or provider restrictions.

When an API quota is reached, provide graceful fallback behavior.

Do not replace real functionality with fabricated successful responses.

---

# 33. Essential privacy and application safety

Keep the implementation practical without unnecessary enterprise complexity.

However, health profiles and allergy information are sensitive.

Implement:

- Account data isolation.
- Essential access controls.
- Secure password handling.
- Input validation.
- API key protection.
- Safe file upload handling.
- Safe image URL retrieval.
- Appropriate session management.
- Minimal external transmission of health information.
- Safe error logging without secrets.

Do not expose personal health information in logs.

Do not include real credentials in Git commits.

Use environment variables or local ignored configuration files.

Provide `.env.example` containing placeholders only.

Clearly communicate that nutritional suitability information is educational and does not replace medical advice.

Do not diagnose or treat medical conditions.

---

# 34. Explicitly excluded features

Do not add:

- Admin dashboard.
- Doctor dashboard.
- Public social networking.
- Followers.
- Comments.
- In-app messaging.
- AI chatbot.
- Meal planner.
- Fitness tracker.
- Calorie consumption diary.
- Food expense tracker.
- Medical report analysis.
- Paid subscriptions.
- Analysis sharing.
- OTP authentication.
- Two-factor authentication.
- Unnecessary enterprise infrastructure.
- Extensive project documentation.
- Architecture diagram deliverables.

Focus on the approved project scope.

Do not introduce unrelated features simply because they are common in nutrition applications.

---

# 35. Controlled implementation phases

Do not attempt to generate the entire application in one uncontrolled operation.

Use the following phases.

## Phase 0 — Audit and preparation

- Inspect workspace.
- Inspect Stitch designs.
- Inspect Botanical Precision design system.
- Verify Claude's findings.
- Inspect reference websites if accessible.
- Check development environment.
- Establish project structure.
- Create concise implementation task tracking.
- Initialize local Git.

## Phase 1 — Frontend foundation

- Configure Vite.
- Configure local Tailwind.
- Create design tokens.
- Implement shared styles.
- Implement reusable components.
- Implement global navigation.
- Implement responsive application shell.
- Implement global theme management.

## Phase 2 — Complete frontend

Implement all approved pages using the Stitch designs.

Use temporary development fixtures only where backend endpoints are not ready.

Create complete loading, error and empty states.

Verify responsive layouts before proceeding.

## Phase 3 — Java and MySQL backend

- Initialize Spring Boot.
- Configure MySQL.
- Implement database migrations.
- Implement entities and repositories.
- Implement service layer.
- Implement REST controllers.
- Implement account authentication.
- Implement health profiles.
- Implement hydration and scan history persistence.

## Phase 4 — Real food scanning and data integration

- Camera.
- Upload.
- Online image URL.
- Gemini recognition.
- Multiple food detection.
- Barcode scanning.
- OCR.
- USDA integration.
- Open Food Facts integration.
- Manual search.
- Serving calculations.

## Phase 5 — Personalized analysis and alternatives

- Health profile integration.
- Allergy confirmation.
- Suitability rules.
- Nutrition calculations.
- Food health score.
- Nutrient matching.
- Equivalent serving calculations.
- Alternative ranking.
- Comparison charts.
- Saved results.

## Phase 6 — Premium 3D and motion

- Three.js landing hero.
- Interactive food visuals.
- Actual 3D hydration bottle.
- GSAP motion system.
- Scanner animations.
- Chart animations.
- Micro-interactions.
- Performance fallbacks.

## Phase 7 — Final integration

- Connect every frontend page to the actual backend.
- Remove production mock data.
- Verify all navigation.
- Complete theme support.
- Complete PWA functionality.
- Verify persistence.
- Optimize assets.
- Remove unused working-frontend code.

## Phase 8 — Testing and debugging

- Run backend tests.
- Run frontend tests.
- Run integration tests.
- Run Playwright browser tests.
- Test mobile, tablet and desktop.
- Test light and dark themes.
- Test API failures.
- Test database persistence.
- Fix discovered errors.
- Re-run affected tests.
- Record unresolved blockers.

## Phase 9 — Final delivery

- Verify clean builds.
- Verify application startup.
- Provide simple startup commands.
- Provide local application URL.
- Provide concise configuration instructions.
- Summarize verified functionality.
- Identify unverified or blocked functionality.
- Create a stable local Git checkpoint.

---

# 36. Mandatory automated and browser testing

Do not consider a feature completed merely because its source code exists.

Test actual behavior.

## Authentication tests

- Register account.
- Login.
- Incorrect password.
- Logout.
- Persistent login.
- Google sign-in when configured.
- Password reset when configured.
- Account isolation.

## Profile tests

- Complete onboarding.
- Edit profile.
- Add health condition.
- Add allergy.
- Add family profile.
- Edit family profile.
- Verify profile-specific records.

## Food scanning tests

Use representative examples such as:

- Banana.
- Apple.
- Idli.
- Masala dosa.
- Rice-based meal.
- Multiple foods on one plate.
- Packaged biscuit product.
- Packaged beverage.
- Nutrition label.
- Invalid image.
- Unknown food.
- Camera permission denied.
- Unsupported barcode.
- Failed image URL.

Do not fabricate successful test outcomes.

## Nutrition calculation tests

Verify:

- Per-100g calculations.
- Different serving quantities.
- Unit conversion.
- Missing nutrients.
- Zero values.
- Invalid quantities.
- Raw versus cooked distinctions.
- Daily requirement percentages.

## Allergy and alternative tests

Verify:

- Reported allergy.
- No reported allergy.
- Unsure allergy response.
- Existing allergy conflict.
- Multiple health restrictions.
- Dietary preferences.
- No suitable alternatives.
- Missing candidate nutrient information.
- Equivalent serving calculations.
- Approximate nutrient matching.

## Hydration tests

Verify:

- Add water.
- Correct entry.
- Custom quantity.
- Target adjustment.
- Daily date handling.
- 3D bottle synchronization.
- Database persistence.
- Reminder permission handling.

## History tests

Verify:

- Save scan.
- Reopen analysis.
- Favourite food.
- Save alternative.
- Search history.
- Filter history.
- Delete scan.
- Reanalyse food.
- Family profile separation.
- Persistence after restart.

## Responsive tests

Test every major page on mobile, tablet and desktop.

Check:

- Horizontal overflow.
- Navigation.
- Forms.
- Modals.
- Charts.
- Text visibility.
- Image loading.
- Touch targets.
- Scrolling.
- Theme consistency.

## 3D tests

Verify:

- WebGL rendering.
- Hydration level changes.
- Resize behavior.
- Reduced-motion mode.
- WebGL fallback.
- Off-screen animation pause.
- Resource cleanup.
- No major memory leaks.

## API failure tests

Verify:

- Missing API key.
- Gemini quota exceeded.
- Network unavailable.
- Invalid API response.
- Nutrition database unavailable.
- Barcode not found.
- MySQL unavailable.

The application must display meaningful errors instead of crashing.

---

# 37. Error correction policy

Whenever an error is discovered:

1. Identify the actual root cause.
2. Reproduce the issue.
3. Make a targeted fix.
4. Run relevant tests.
5. Verify the fix.
6. Check for regressions.
7. Update task status.

Do not repeatedly regenerate working files.

Do not suppress errors simply to make the build appear successful.

Do not remove approved functionality to make tests pass.

Do not replace actual API responses with fake data to hide failures.

Do not claim zero errors unless the relevant verification has actually been performed.

---

# 38. Git checkpoints

Maintain local version control.

Create meaningful checkpoints after stable phases, for example:

- Project foundation.
- Responsive frontend completed.
- Java and MySQL integration.
- Food scanning integration.
- Personalized recommendation engine.
- 3D and animation implementation.
- Final tested release.

Before major changes, ensure existing working code can be recovered.

Do not push to GitHub or create a remote repository without permission.

Do not commit secrets, uploaded private health information, build caches or unnecessary generated files.

---

# 39. Simple application startup

Provide simple Windows-compatible startup commands.

Where practical, create:

- `scripts/start-dev.cmd`
- `scripts/stop-dev.cmd`

A PowerShell equivalent may also be provided, but ensure the CMD alternative works without requiring unnecessary execution-policy changes.

The startup process should:

- Verify required dependencies.
- Verify MySQL availability.
- Start the Spring Boot backend.
- Start the Vite frontend.
- Display local application URLs.
- Display meaningful startup errors.

Do not modify global PowerShell execution policies.

Use available ports and report the actual selected ports.

---

# 40. Agent operating instructions

Maintain concise shared instruction files:

## AGENTS.md

Store essential coding rules, project scope, technology restrictions and implementation conventions.

## REQUIREMENTS.md

Store the approved functional requirements.

## DESIGN.md

Store the Botanical Precision visual rules and references to original Stitch exports.

## TASKS.md

Maintain:

- Completed tasks.
- Current phase.
- Pending tasks.
- Known blockers.
- Test results.
- Next action.

These files must allow future agent conversations to resume work without repeating the entire master prompt.

Update task status after meaningful progress.

Do not spend excessive tokens producing long progress reports.

Use concise summaries.

Work autonomously through reversible development tasks.

Ask for my interaction only when genuinely necessary, such as:

- MySQL credentials.
- Gemini API key.
- USDA API key.
- Google OAuth configuration.
- Email provider configuration.
- Required administrator permission.
- Potentially destructive operation.
- Paid service activation.

Do not stop all development because one external credential is missing.

Continue unrelated implementation work.

If the agent session or usage limit is approaching, finish the current safe task, save progress, update TASKS.md and create an appropriate local checkpoint.

Do not leave the project in an unnecessarily broken intermediate state.

---

# 41. Definition of completion

The project is complete only when:

- The approved Stitch visual identity is preserved.
- All approved application pages exist.
- Navigation works.
- The application uses actual Java and Spring Boot.
- Hibernate connects to actual MySQL.
- Registration and configured authentication work.
- Health profiles persist.
- Food scanning works with actual supported inputs.
- Nutrition data comes from real sources or clearly identified estimates.
- Serving calculations are accurate.
- Allergy confirmation works.
- Personalized suitability uses saved health information.
- Alternative recommendations use actual nutritional comparisons.
- Scan history persists.
- Hydration tracking persists.
- The 3D hydration bottle reflects real hydration data.
- Three.js and GSAP provide actual visual interactions.
- Mobile, tablet and desktop layouts are tested.
- Light and dark themes are readable.
- Important error states are handled.
- Automated tests are executed.
- Discovered critical errors are corrected.
- Startup instructions work.
- No production mock functionality is disguised as a real feature.
- No paid service has been enabled without permission.

If external credentials or service availability prevent verification, clearly identify the affected features as blocked or unverified.

Do not label blocked functionality as completed.

---

# 42. Final delivery report

At the end, provide a concise report containing:

1. Implemented functionality.
2. Verified functionality.
3. Tests executed and their actual results.
4. Remaining issues or blockers.
5. API configuration status.
6. MySQL connection status.
7. Responsive design verification.
8. 3D and animation verification.
9. Performance measurements where available.
10. Exact commands to start the application.
11. Actual local frontend and backend URLs.
12. Any unavoidable manual configuration required from me.

Do not provide unnecessary marketing descriptions.

Do not claim the application is fully functional without evidence.

---

# START DEVELOPMENT NOW

Begin with Phase 0.

Inspect the authorized workspace, the original Stitch exports, the Botanical Precision design system and the development environment.

Create the lightweight shared instruction files and establish the implementation plan.

Then proceed through the development phases autonomously, using targeted changes, automated tests and local Git checkpoints.

Do not regenerate the approved designs from scratch.

Do not touch my old project.

Do not deliver a static prototype.

Build a real, premium, responsive, AI-powered Nutri Fact Analyser application with actual Java, Spring Boot, Hibernate, MySQL, food scanning, personalized nutritional analysis, comparable food alternatives and immersive interactive 3D visual experiences.

Prioritize correctness, visual quality, usability, performance, free-tier efficiency and maintainability.