---
name: "Nutri Fact Analyser — Botanical Precision"
description: "A multicolour, warm-ivory and deep-midnight nutrition intelligence design system combining editorial food photography with clinical-grade clarity."
---

## Overview

**Nutri Fact Analyser** is an AI-powered food scanning and personalized nutrition analysis platform. Its visual language blends the tactile warmth of an editorial food journal with the crispness of modern Apple-grade healthcare interfaces. Rather than leaning on a single monotonous green, the system assigns distinct, purposeful colour domains to every nutritional signal—emerald for wholesome recommendations, ocean blue for hydration, energetic orange for calories, violet for vitamins and AI insights, rose for allergy alerts, amber for moderation, and teal for healthier swaps—set against calm ivory surfaces in light mode and deep midnight surfaces in dark mode.

The interface is designed for everyday consumers who want instant clarity without clinical intimidation: generous whitespace, bento-style modular cards, subtle frosted-glass overlays over rich food photography, and purposeful motion that brings hydration levels, nutrient rings, and 3D food visuals to life.

## Colors

Each nutritional domain carries its own distinct hue so users can read suitability, hydration, energy, and AI insights at a glance without reading dense tables. Colour is always paired with an icon or concise label.

- **Primary (Emerald):** Healthy food suitability, positive recommendations, and primary confirmation actions.
- **Secondary (Ocean Blue):** Hydration tracking, animated water bottle levels, and water intake goals.
- **Tertiary (Violet):** Vitamins, micronutrients, and AI-powered food recognition insights.
- **Calories (Orange):** Energy, calorie budgets, and active burn metrics.
- **Concern (Rose):** Allergies, dietary restrictions, and high-sugar/sodium warnings.
- **Moderation (Amber):** Foods to consume mindfully or in controlled portions.
- **Alternatives (Teal):** Healthier food swaps and comparable Indian & Tamil Nadu alternatives.

```yaml
colors:
  calories: "#C2410C"
  on-calories: "#FFFFFF"
  calories-container: "#FFF7ED"
  on-calories-container: "#9A3412"
  concern: "#BE123C"
  on-concern: "#FFFFFF"
  concern-container: "#FFF1F2"
  on-concern-container: "#881337"
  moderation: "#B45309"
  on-moderation: "#FFFFFF"
  moderation-container: "#FFFBEB"
  on-moderation-container: "#78350F"
  alternatives: "#0F766E"
  on-alternatives: "#FFFFFF"
  alternatives-container: "#F0FDFA"
  on-alternatives-container: "#134E4A"
  light:
    primary: "#006948"
    on-primary: "#FFFFFF"
    primary-container: "#E7F7EE"
    on-primary-container: "#003825"
    secondary: "#006398"
    on-secondary: "#FFFFFF"
    secondary-container: "#E7F2FF"
    on-secondary-container: "#003351"
    tertiary: "#712AE2"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#F3EBFF"
    on-tertiary-container: "#3F008E"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FBF9F6"
    on-background: "#1B1C1A"
    surface: "#FBF9F6"
    surface-dim: "#EAE7E1"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F2EC"
    surface-container: "#EFEDE7"
    surface-container-high: "#E8E5DF"
    surface-container-highest: "#E1DED7"
    on-surface: "#1B1C1A"
    surface-variant: "#D8E6DC"
    on-surface-variant: "#3D4A42"
    outline: "#6D7A72"
    outline-variant: "#D6D3CD"
    inverse-surface: "#1E2430"
    inverse-on-surface: "#F2F0ED"
    inverse-primary: "#68DBA9"
    shadow: "#0F172A"
    scrim: "#0B1120"
  dark:
    primary: "#68DBA9"
    on-primary: "#003825"
    primary-container: "#064E3B"
    on-primary-container: "#BEFFDC"
    secondary: "#93CCFF"
    on-secondary: "#003351"
    secondary-container: "#0C4A6E"
    on-secondary-container: "#E7F2FF"
    tertiary: "#D2BBFF"
    on-tertiary: "#3F008E"
    tertiary-container: "#4C1D95"
    on-tertiary-container: "#F3EBFF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0B1120"
    on-background: "#E2E8F0"
    surface: "#0B1120"
    surface-dim: "#070B14"
    surface-bright: "#1E293B"
    surface-container-lowest: "#070B14"
    surface-container-low: "#111827"
    surface-container: "#161F30"
    surface-container-high: "#1E293B"
    surface-container-highest: "#273549"
    on-surface: "#F1F5F9"
    surface-variant: "#1E293B"
    on-surface-variant: "#CBD5E1"
    outline: "#64748B"
    outline-variant: "#334155"
    inverse-surface: "#F1F5F9"
    inverse-on-surface: "#0F172A"
    inverse-primary: "#006948"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Plus Jakarta Sans** anchors all headlines, card titles, and display numbers with geometric warmth and contemporary polish. **Instrument Sans** handles body copy, nutritional descriptions, and form controls for effortless legibility on dense nutrition labels. **Red Hat Mono** formats barcodes, serving weights, and tabular nutrient figures.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 44px
    fontWeight: 800
    lineHeight: 52px
    letterSpacing: -0.025em
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.015em
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.03em
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0em
```

## Layout & Spacing

Desktop uses a three-zone application shell: a fixed 240px left navigation rail, a spacious central Instagram-inspired feed column (`max-w-3xl`), and a 340px contextual right sidebar for live hydration, daily nutrient targets, and personal health insights. Tablet collapses the right sidebar below or into a two-column bento grid. Mobile uses a single-column fluid layout with a fixed bottom navigation bar (`Home`, `Explore`, prominent central `Scan` button, `History`, `Profile`).

Spacing follows an 8px base grid with 4px half-steps for tight badge and icon alignment.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through **tonal surface layering** (`surface` → `surface-container-low` → `surface-container-lowest`) paired with ultra-soft, wide-diffused ambient shadows (`0 8px 30px rgba(15, 23, 42, 0.05)`) rather than heavy borders. Subtle glassmorphism (`backdrop-blur-md` with semi-transparent surface fills) is reserved for floating scanner reticles, image-overlay suitability pills, and sticky navigation headers.

## Shapes

Cards and containers use refined, approachable curves—never pill-shaped boxes for large cards—balancing Apple-like hardware precision with organic warmth. Nested elements step down in radius (`outer - padding`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is purposeful, fluid, and organic. Interactive presses respond immediately; nutrient rings, hydration liquid levels, and floating 3D produce elements use smooth cubic-bezier easing. All animations respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  nutrient-fill:
    duration: 600ms
    delay: 80ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
```

## Voice & Content Strategy

- **Tone:** Encouraging, clear, and medically responsible—never alarmist or preachy. Example: *"Generally suitable for your profile — rich in potassium and natural fibre."* Never: *"100% medically safe!"*
- **Capitalisation:** Sentence case for greetings, tips, and suitability explanations; Title Case for screen titles and primary navigation items.
- **Action Labels:** Specific verb-led labels (`Scan Food`, `View Analysis`, `Add 250 ml`, `Save Analysis`, `Compare Alternatives`).
- **Numbers & Units:** Tabular numerals (`tabular-nums`) for all calories (`kcal`), macros (`g`), hydration (`ml` / `L`), and BMI values.
- **Transparency:** Clearly distinguish between verified nutrition database values (`Verified Data`) and AI-estimated portion values (`AI Estimate`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
