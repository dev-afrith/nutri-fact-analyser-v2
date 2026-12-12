import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, getState, setState } from '../state/store.js';
import { suitabilityBadge, sourceBadge, foodImageWithFallback, emptyState, profileNotice } from '../components/ui.js';
import { resolveFoodImage } from '../utils/imageResolver.js';
import { showToast, showConfirmDialog } from '../components/feedback.js';
import { announce, escapeHtml, formatNumber } from '../utils/a11y.js';
import { evaluateFood, flagLabel } from '../utils/profileRules.js';

const NUTRIENT_GUIDE = [
  { key: 'sugarG', label: 'Sugar', unit: 'g', bg: 'bg-moderation-container/70 dark:bg-amber-950/35', why: 'Quick energy; high added sugar may spike blood glucose.' },
  { key: 'fibreG', label: 'Dietary Fibre', unit: 'g', bg: 'bg-alternatives-container/80 dark:bg-teal-950/35', why: 'Supports digestive health and steadies sugar absorption.' },
  { key: 'saturatedFatG', label: 'Saturated Fat', unit: 'g', bg: 'bg-calories-container/75 dark:bg-orange-950/35', why: 'Limit excess intake to support heart and cholesterol health.' },
  { key: 'sodiumMg', label: 'Sodium', unit: 'mg', bg: 'bg-concern-container/60 dark:bg-rose-950/35', why: 'Supports fluid balance, but excess sodium can raise blood pressure.' },
  { key: 'potassiumMg', label: 'Potassium', unit: 'mg', bg: 'bg-light-secondary-container/70 dark:bg-dark-secondary-container/35', why: 'Supports nerve signals, muscle function, and blood pressure balance.' },
  { key: 'calciumMg', label: 'Calcium', unit: 'mg', bg: 'bg-light-primary-container/70 dark:bg-dark-primary-container/35', why: 'Supports strong bones, teeth, and muscle contraction.' },
  { key: 'ironMg', label: 'Iron', unit: 'mg', dec: 2, bg: 'bg-light-tertiary-container/70 dark:bg-dark-tertiary-container/35', why: 'Essential for oxygen transport in red blood cells.' },
  { key: 'vitaminCMg', label: 'Vitamin C', unit: 'mg', bg: 'bg-light-tertiary-container/70 dark:bg-dark-tertiary-container/35', why: 'Antioxidant that supports immunity and plant iron absorption.' },
];

export function renderAnalysisPage(root, navigate) {
  let macroChart = null;
  const profile = getActiveProfile();
  let analysis = getState().currentAnalysis;

  if (!analysis) {
    const contentHtml = emptyState({
      iconName: 'scan',
      title: 'No food selected for analysis',
      description: 'Scan a food, search by name, or select an item from your history to view detailed nutritional analysis.',
      actionLabel: 'Open Food Scanner',
      actionHref: 'scanner',
    });
    root.innerHTML = renderAppShell({ activeRoute: 'analysis', contentHtml });
    bindShellEvents(root, () => renderAnalysisPage(root, navigate));
    return () => {};
  }

  let allergyResponse = analysis.allergyResponse || null;
  let servingUnit = 'g';

  function fmtVal(val, unit, dec = 1) {
    if (val === null || val === undefined || Number.isNaN(Number(val))) {
      return '<span class="text-light-on-surface-variant dark:text-dark-on-surface-variant text-body-sm">Data unavailable</span>';
    }
    return `<strong>${formatNumber(val, dec)} ${unit}</strong>`;
  }

  function render() {
    if (macroChart) {
      macroChart.destroy();
      macroChart = null;
    }

    const n = analysis.nutrients || {};
    const p100 = analysis.per100gNutrients || {};
    const pct = analysis.dailyPercentages || {};
    const isPackaged = Boolean(analysis.isPackaged);
    const score = analysis.healthScore;
    const scoreOffset = score !== null && score !== undefined ? Math.round(188 - (score / 100) * 188) : 188;
    const breakdown = analysis.healthScoreBreakdown || { positive: [], negative: [], missing: [], method: '' };
    const resolvedImg = resolveFoodImage(analysis.imageUrl, analysis.foodName, { isPackaged, category: analysis.category });

    const family = (getState().profiles || []).filter((p) => p && p.id !== getActiveProfile()?.id);
    const familyHtml = family.length
      ? `<section class="rounded-xl glass-panel p-4 space-y-2">
          <h2 class="text-label-md uppercase tracking-[0.12em] text-light-on-surface-variant dark:text-dark-on-surface-variant">For the family</h2>
          <ul class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            ${family
              .map((p) => {
                const result = evaluateFood(analysis, p);
                const label = result.level === 'ok' ? 'Fits' : flagLabel(result);
                const tone = result.level === 'avoid' ? 'text-concern' : result.level === 'caution' ? 'text-moderation' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant';
                return `<li class="flex items-center justify-between gap-3 py-2">
                  <span class="text-body-md">${escapeHtml(p.fullName)}</span>
                  <span class="text-label-md font-medium ${tone}">${escapeHtml(label)}</span>
                </li>`;
              })
              .join('')}
          </ul>
        </section>`
      : '';

    const contentHtml = `
      <div class="space-y-6">
        ${profileNotice({ ...analysis, servingGrams: analysis.servingGrams }, getActiveProfile())}
        ${familyHtml}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Left Column: Food Hero + Serving Calculator + Macronutrients -->
          <div class="lg:col-span-7 space-y-6">
            <section class="rounded-xl glass-panel overflow-hidden shadow-ambient-lg">
              <div class="relative aspect-[16/10] overflow-hidden group bg-light-surface-container dark:bg-dark-surface-container">
                ${foodImageWithFallback(analysis.imageUrl, analysis.foodName, 'w-full h-full object-cover group-hover:scale-105', true, { isPackaged, category: analysis.category })}
                ${
                  isPackaged
                    ? `<div class="absolute top-3 left-3"><span class="px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface-container/95 text-label-sm font-medium">Packaged product</span></div>`
                    : ''
                }
                <button type="button" id="fullscreen-img-btn" class="absolute bottom-3 right-3 min-h-[38px] px-3.5 py-1.5 rounded-full glass-panel text-label-sm font-semibold inline-flex items-center gap-1.5 shadow-sm hover:opacity-95" aria-label="View food image fullscreen">
                  ${icon('eye', 'w-4 h-4')} Preview Fullscreen
                </button>
              </div>
              <div class="p-5 sm:p-6 space-y-4 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant">
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p class="text-label-md text-light-primary dark:text-dark-primary font-semibold">${escapeHtml(analysis.category || 'Food Analysis')}</p>
                    <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">${escapeHtml(analysis.foodName)}</h1>
                    ${analysis.brand ? `<p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Brand: ${escapeHtml(analysis.brand)} ${analysis.barcode ? `· <span class="font-mono">${escapeHtml(analysis.barcode)}</span>` : ''}</p>` : ''}
                    <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">Source: ${sourceBadge(analysis.dataSource)}</p>
                  </div>
                  <button type="button" id="save-analysis-btn" class="min-h-[44px] px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-semibold inline-flex items-center gap-1.5 shadow-sm">
                    ${icon('bookmark', 'w-4 h-4')} Save Analysis
                  </button>
                </div>

                <!-- Interactive Serving Quantity Calculator -->
                <form id="serving-calc-form" class="p-3.5 rounded-xl bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 border border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
                  <div class="flex items-center gap-2">
                    <button type="button" id="qty-dec-btn" class="w-10 h-10 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container" aria-label="Decrease serving quantity">
                      ${icon('minus', 'w-4 h-4')}
                    </button>
                    <input id="serving-grams-input" type="number" min="1" max="5000" step="1" value="${analysis.servingGrams || 100}" aria-label="Serving quantity" class="w-20 min-h-[40px] rounded-full text-center font-mono tabular-nums" />
                    <button type="button" id="qty-inc-btn" class="w-10 h-10 rounded-full border border-light-outline-variant flex items-center justify-center hover:bg-light-surface-container" aria-label="Increase serving quantity">
                      ${icon('plus', 'w-4 h-4')}
                    </button>
                    <select id="serving-unit-select" aria-label="Serving unit" class="min-h-[40px] rounded-full text-body-sm px-3">
                      <option value="g" ${servingUnit === 'g' ? 'selected' : ''}>grams (g)</option>
                      <option value="ml" ${servingUnit === 'ml' ? 'selected' : ''}>ml</option>
                      <option value="piece" ${servingUnit === 'piece' ? 'selected' : ''}>piece (100g est.)</option>
                      <option value="cup" ${servingUnit === 'cup' ? 'selected' : ''}>cup (240ml est.)</option>
                      <option value="bowl" ${servingUnit === 'bowl' ? 'selected' : ''}>bowl (250g est.)</option>
                      <option value="serving" ${servingUnit === 'serving' ? 'selected' : ''}>serving (150g est.)</option>
                    </select>
                  </div>
                  <button type="submit" class="min-h-[40px] px-5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-md font-semibold">
                    Recalculate
                  </button>
                </form>
                <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-mono">
                  Showing values for <strong>${formatNumber(analysis.servingGrams || 100)} g</strong> · Reference per 100g: ${p100.caloriesKcal !== null && p100.caloriesKcal !== undefined ? `${formatNumber(p100.caloriesKcal)} kcal` : 'Data unavailable'}
                </p>
              </div>
            </section>

            <!-- Macronutrients & Plain-English Explanations -->
            <section class="rounded-xl glass-panel p-5 sm:p-6 shadow-ambient space-y-5">
              <div class="flex items-center justify-between">
                <div>
                  <h2 class="font-headline text-headline-sm">Macronutrients & Daily Value</h2>
                  <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">What this serving provides and why each macronutrient matters.</p>
                </div>
                <span class="font-mono text-title-md font-bold text-calories tabular-nums">${n.caloriesKcal !== null && n.caloriesKcal !== undefined ? `${formatNumber(n.caloriesKcal)} kcal` : 'Energy unavailable'}</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div class="sm:col-span-5 h-48 flex items-center justify-center">
                  <canvas id="macro-doughnut-chart" aria-label="Macronutrient distribution chart"></canvas>
                </div>
                <div class="sm:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div class="p-3.5 rounded-lg bg-light-secondary-container/80 dark:bg-dark-secondary-container/45 border border-light-secondary/15 space-y-1">
                    <p class="text-label-sm text-light-on-secondary-container dark:text-dark-on-secondary-container font-semibold">Carbohydrates</p>
                    <p class="font-mono text-headline-sm font-bold tabular-nums text-light-secondary dark:text-dark-secondary">${n.carbsG !== null && n.carbsG !== undefined ? `${formatNumber(n.carbsG, 1)}g` : 'Unknown'}</p>
                    <p class="text-[11px] opacity-85">${typeof pct.carbs === 'number' ? `${pct.carbs}% DV · ` : ''}Primary fuel for brain & muscles.</p>
                  </div>
                  <div class="p-3.5 rounded-lg bg-light-primary-container/80 dark:bg-dark-primary-container/45 border border-light-primary/15 space-y-1">
                    <p class="text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container font-semibold">Protein</p>
                    <p class="font-mono text-headline-sm font-bold tabular-nums text-light-primary dark:text-dark-primary">${n.proteinG !== null && n.proteinG !== undefined ? `${formatNumber(n.proteinG, 1)}g` : 'Unknown'}</p>
                    <p class="text-[11px] opacity-85">${typeof pct.protein === 'number' ? `${pct.protein}% DV · ` : ''}Supports muscle & tissue repair.</p>
                  </div>
                  <div class="p-3.5 rounded-lg bg-alternatives-container dark:bg-teal-950/45 border border-alternatives/15 space-y-1">
                    <p class="text-label-sm text-on-alternatives-container dark:text-teal-200 font-semibold">Dietary Fibre</p>
                    <p class="font-mono text-headline-sm font-bold tabular-nums text-alternatives dark:text-teal-300">${n.fibreG !== null && n.fibreG !== undefined ? `${formatNumber(n.fibreG, 1)}g` : 'Unknown'}</p>
                    <p class="text-[11px] opacity-85">Supports digestion & steady glucose.</p>
                  </div>
                  <div class="p-3.5 rounded-lg bg-moderation-container dark:bg-amber-950/45 border border-moderation/15 space-y-1">
                    <p class="text-label-sm text-on-moderation-container dark:text-amber-200 font-semibold">Total Fat</p>
                    <p class="font-mono text-headline-sm font-bold tabular-nums text-moderation dark:text-amber-300">${n.fatG !== null && n.fatG !== undefined ? `${formatNumber(n.fatG, 1)}g` : 'Unknown'}</p>
                    <p class="text-[11px] opacity-85">${typeof pct.fat === 'number' ? `${pct.fat}% DV · ` : ''}Energy & vitamin absorption.</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <!-- Right Column: Explainable Health Score + Allergy Analysis + Suitability -->
          <div class="lg:col-span-5 space-y-6">
            <section class="rounded-xl bg-gradient-to-br from-light-primary-container/60 via-light-surface-container-lowest to-light-surface-container-lowest dark:from-dark-primary-container/35 dark:via-dark-surface-container-low dark:to-dark-surface-container-low border border-light-primary/20 p-5 shadow-ambient space-y-4">
              <div class="flex items-center gap-4">
                <div class="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg viewBox="0 0 72 72" class="w-16 h-16 -rotate-90" aria-hidden="true">
                    <circle cx="36" cy="36" r="30" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="6" class="text-light-primary dark:text-dark-primary"/>
                    <circle cx="36" cy="36" r="30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="188" stroke-dashoffset="${scoreOffset}" class="text-light-primary dark:text-dark-primary"/>
                  </svg>
                  <span class="absolute font-mono text-title-md font-bold tabular-nums">${score ?? '—'}</span>
                </div>
                <div>
                  <p class="text-label-sm text-light-primary dark:text-dark-primary font-semibold">Explainable Food Health Score</p>
                  <h2 class="font-headline text-title-md">${score !== null && score !== undefined ? `${score} / 100 · Nutrient Density` : 'Insufficient data to calculate a reliable score.'}</h2>
                </div>
              </div>
              <div class="text-body-sm space-y-1.5 pt-2 border-t border-light-outline-variant/40">
                ${breakdown.positive?.length ? `<p class="text-light-primary dark:text-dark-primary"><strong>+ Positive:</strong> ${escapeHtml(breakdown.positive.join(', '))}</p>` : ''}
                ${breakdown.negative?.length ? `<p class="text-concern"><strong>− Concerns:</strong> ${escapeHtml(breakdown.negative.join(', '))}</p>` : ''}
                ${breakdown.missing?.length ? `<p class="text-light-on-surface-variant dark:text-dark-on-surface-variant"><strong>Missing data:</strong> ${escapeHtml(breakdown.missing.join(', '))}</p>` : ''}
                <p class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(breakdown.method || 'Educational indicator only — not a medical safety guarantee.')}</p>
              </div>
            </section>

            <!-- Prominent Allergy & Personalized Suitability Section -->
            <section aria-labelledby="allergy-q-heading" class="rounded-xl bg-concern-container/45 dark:bg-rose-950/35 border border-concern/30 p-5 space-y-3 shadow-ambient">
              <p class="text-label-sm text-concern font-semibold uppercase tracking-wide">Allergy & Personalized Suitability</p>
              <h2 id="allergy-q-heading" class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Are you allergic to ${escapeHtml(analysis.foodName)}?
              </h2>
              <div class="flex flex-wrap gap-2">
                ${[
                  { id: 'YES', label: 'Yes' },
                  { id: 'NO', label: 'No' },
                  { id: 'NOT_SURE', label: 'Not sure' },
                ]
                  .map(
                    (opt) => `
                  <button type="button" data-allergy-ans="${opt.id}" class="min-h-[42px] px-4 py-1.5 rounded-full text-label-md font-semibold border transition-colors ${
                      allergyResponse === opt.id
                        ? 'bg-concern text-on-concern border-transparent shadow-sm'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                    }">${opt.label}</button>`
                  )
                  .join('')}
              </div>
              <div class="p-3.5 rounded-lg bg-light-surface-container-lowest/85 dark:bg-dark-surface-container/85 space-y-1.5">
                <div>${suitabilityBadge(analysis.suitabilityStatus)}</div>
                <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(analysis.suitabilityReason || '')}</p>
                <p class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ${
                    analysis.declaredAllergens?.length
                      ? `Declared allergens: ${escapeHtml(analysis.declaredAllergens.join(', '))}.`
                      : 'Declared allergen data unavailable — never assume allergy-free without checking packaging.'
                  }
                </p>
              </div>
            </section>

            <!-- Benefits & Concerns + Alternatives CTA -->
            <section class="rounded-xl glass-panel p-5 shadow-ambient space-y-4">
              <div class="space-y-2">
                <h3 class="text-label-md text-light-primary dark:text-dark-primary font-semibold">Health Benefits</h3>
                <ul class="text-body-sm space-y-1 list-disc list-inside text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  ${(analysis.benefits || ['Provides natural energy and dietary nutrients']).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
                </ul>
                ${
                  analysis.concerns?.length
                    ? `<h3 class="text-label-md text-concern font-semibold pt-2">Potential Concerns</h3>
                       <ul class="text-body-sm space-y-1 list-disc list-inside text-on-concern-container dark:text-rose-200">
                         ${analysis.concerns.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
                       </ul>`
                    : ''
                }
              </div>
              <button type="button" id="find-alternatives-btn" class="magnetic-btn w-full min-h-[48px] px-5 py-3 rounded-full bg-alternatives text-on-alternatives text-label-lg font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 shadow-ambient">
                ${icon('swap', 'w-5 h-5')}
                <span>Find Personalized Alternatives</span>
              </button>
            </section>
          </div>
        </div>

        <!-- Detailed Micronutrients with Plain-English Explanations -->
        <section class="rounded-xl glass-panel p-5 shadow-ambient space-y-4">
          <div>
            <h2 class="font-headline text-headline-sm">Vitamins, Minerals & What Each Nutrient Means</h2>
            <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Actual amounts in this serving alongside educational nutrient roles.</p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${NUTRIENT_GUIDE.map(
              (item) => `
              <div class="p-3.5 rounded-lg ${item.bg} space-y-1">
                <div class="flex items-center justify-between font-mono text-body-sm tabular-nums">
                  <span class="font-sans font-semibold">${item.label}</span>
                  ${fmtVal(n[item.key], item.unit, item.dec || 1)}
                </div>
                <p class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug">${item.why}</p>
              </div>`
            ).join('')}
          </div>
        </section>

        <!-- Packaged Food Ingredients & Declared Allergens -->
        ${
          isPackaged || analysis.ingredientsText || analysis.declaredAllergens?.length
            ? `<section class="rounded-xl bg-gradient-to-br from-light-secondary-container/40 via-light-surface-container-lowest to-light-tertiary-container/40 dark:from-dark-secondary-container/25 dark:via-dark-surface-container-low dark:to-dark-tertiary-container/25 border border-light-secondary/20 p-5 shadow-ambient space-y-4">
                <h2 class="font-headline text-headline-sm">Packaged Food Ingredients & Allergen Warnings</h2>
                <div>
                  <p class="text-label-md mb-1">Ingredients</p>
                  <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(analysis.ingredientsText || 'Ingredient list unavailable from data source.')}</p>
                </div>
              </section>`
            : ''
        }
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'analysis', contentHtml });
    bindShellEvents(root, () => render());
    bindEvents(resolvedImg);
    mountChart(n);
  }

  async function mountChart(n) {
    const canvas = root.querySelector('#macro-doughnut-chart');
    if (!canvas) return;
    const { Chart, DoughnutController, ArcElement, Tooltip, Legend } = await import('chart.js');
    Chart.register(DoughnutController, ArcElement, Tooltip, Legend);
    const isDark = document.documentElement.classList.contains('dark');
    macroChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Protein (g)', 'Carbs (g)', 'Fat (g)'],
        datasets: [
          {
            data: [n.proteinG || 0, n.carbsG || 0, n.fatG || 0],
            backgroundColor: isDark ? ['#68DBA9', '#93CCFF', '#D2BBFF'] : ['#006948', '#006398', '#712AE2'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: { position: 'bottom', labels: { color: isDark ? '#E2E8F0' : '#1B1C1A' } },
        },
      },
    });
  }

  function openFullscreenPreview(src, title) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4';
    overlay.innerHTML = `
      <div class="max-w-3xl w-full space-y-3">
        <div class="flex items-center justify-between text-white">
          <p class="font-headline text-title-md">${escapeHtml(title)}</p>
          <button type="button" id="close-fullscreen-btn" class="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25" aria-label="Close fullscreen preview">${icon('x', 'w-5 h-5')}</button>
        </div>
        <img src="${escapeHtml(src)}" alt="${escapeHtml(title)}" class="w-full max-h-[80vh] object-contain rounded-xl bg-black/40" />
      </div>
    `;
    overlay.querySelector('#close-fullscreen-btn').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    modalRoot.appendChild(overlay);
  }

  async function recalculateWith(qty, unit) {
    try {
      analysis = await api.recalculateServing({
        ...analysis,
        profileId: profile?.id,
        servingQuantity: qty,
        servingUnit: unit,
        servingGrams: unit === 'g' || unit === 'ml' ? qty : undefined,
        allergyResponse,
      });
      setState({ currentAnalysis: analysis });
      announce(`Recalculated nutrition for ${analysis.servingGrams} grams.`);
      render();
    } catch (err) {
      showToast(err.message || 'Could not recalculate serving.', 'error');
    }
  }

  function bindEvents(resolvedImg) {
    root.querySelector('#fullscreen-img-btn')?.addEventListener('click', () => {
      openFullscreenPreview(resolvedImg, analysis.foodName);
    });

    root.querySelector('#qty-dec-btn')?.addEventListener('click', () => {
      const inp = root.querySelector('#serving-grams-input');
      const next = Math.max(1, (Number(inp.value) || 100) - (servingUnit === 'g' || servingUnit === 'ml' ? 25 : 1));
      inp.value = String(next);
      recalculateWith(next, servingUnit);
    });

    root.querySelector('#qty-inc-btn')?.addEventListener('click', () => {
      const inp = root.querySelector('#serving-grams-input');
      const next = (Number(inp.value) || 100) + (servingUnit === 'g' || servingUnit === 'ml' ? 25 : 1);
      inp.value = String(next);
      recalculateWith(next, servingUnit);
    });

    root.querySelector('#serving-unit-select')?.addEventListener('change', (e) => {
      servingUnit = e.target.value;
      const inp = root.querySelector('#serving-grams-input');
      if (servingUnit !== 'g' && servingUnit !== 'ml' && Number(inp.value) >= 50) {
        inp.value = '1';
      }
      recalculateWith(Number(inp.value) || 1, servingUnit);
    });

    root.querySelector('#serving-calc-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const qty = Number(root.querySelector('#serving-grams-input').value) || 100;
      await recalculateWith(qty, servingUnit);
    });

    root.querySelectorAll('[data-allergy-ans]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        allergyResponse = btn.dataset.allergyAns;
        try {
          analysis = await api.recalculateServing({
            ...analysis,
            profileId: profile?.id,
            allergyResponse,
          });
          setState({ currentAnalysis: analysis });
          render();

          if (allergyResponse === 'YES' && profile) {
            const saveAllergy = await showConfirmDialog({
              title: 'Save allergy to health profile?',
              message: `Would you like to save "${analysis.foodName}" as an allergy on ${profile.fullName}'s profile?`,
              confirmText: 'Save Allergy',
              danger: true,
            });
            if (saveAllergy) {
              await api.addAllergy(profile.id, analysis.foodName);
              const refreshed = await api.getProfiles();
              setState({ profiles: refreshed });
              showToast(`Added ${analysis.foodName} to ${profile.fullName}'s allergies.`, 'info');
            }
          }
        } catch (err) {
          showToast(err.message || 'Could not update allergy status.', 'error');
        }
      });
    });

    root.querySelector('#save-analysis-btn')?.addEventListener('click', async () => {
      if (!profile) {
        showToast('Please select or create a health profile first.', 'warning');
        return;
      }
      try {
        await api.saveScan({
          profileId: profile.id,
          foodName: analysis.foodName,
          category: analysis.category,
          imageUrl: analysis.imageUrl,
          servingGrams: analysis.servingGrams,
          servingDescription: `${analysis.servingGrams} g`,
          dataSource: analysis.dataSource,
          suitabilityStatus: analysis.suitabilityStatus,
          suitabilityReason: analysis.suitabilityReason,
          allergyResponse,
          nutrients: analysis.nutrients,
          isPackaged: Boolean(analysis.isPackaged),
          barcode: analysis.barcode,
          brand: analysis.brand,
        });
        showToast('Analysis saved to Scan History!', 'success');
      } catch (err) {
        showToast(err.message || 'Could not save analysis.', 'error');
      }
    });

    root.querySelector('#find-alternatives-btn')?.addEventListener('click', () => {
      navigate('alternatives');
    });
  }

  render();
  return () => {
    if (macroChart) macroChart.destroy();
  };
}
