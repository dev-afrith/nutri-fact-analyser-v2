import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, getState, setState } from '../state/store.js';
import { suitabilityBadge, sourceBadge, foodImageWithFallback, emptyState } from '../components/ui.js';
import { showToast, showConfirmDialog } from '../components/feedback.js';
import { announce, escapeHtml, formatNumber } from '../utils/a11y.js';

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

  let allergyResponse = analysis.allergyResponse || null; // 'YES' | 'NO' | 'NOT_SURE'

  function render() {
    if (macroChart) {
      macroChart.destroy();
      macroChart = null;
    }

    const n = analysis.nutrients || {};
    const pct = analysis.dailyPercentages || {};
    const isPackaged = Boolean(analysis.isPackaged);

    const score = analysis.healthScore;
    const scoreOffset = score !== null && score !== undefined ? Math.round(188 - (score / 100) * 188) : 188;

    const contentHtml = `
      <div class="space-y-6">
        <!-- Stitch Two-Column Editorial Layout -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <!-- Left Column: Food Hero + Macronutrients -->
          <div class="lg:col-span-7 space-y-6">
            <section class="rounded-xl glass-panel overflow-hidden shadow-ambient-lg">
              <div class="relative aspect-[16/10] overflow-hidden group bg-light-surface-container dark:bg-dark-surface-container">
                ${foodImageWithFallback(analysis.imageUrl, analysis.foodName, 'w-full h-full object-cover group-hover:scale-105', true, { isPackaged, category: analysis.category })}
                <div class="absolute top-3 left-3 flex flex-wrap gap-2">
                  ${sourceBadge(analysis.dataSource)}
                  ${isPackaged ? `<span class="px-2.5 py-0.5 rounded-full bg-light-secondary text-light-on-secondary text-label-sm font-semibold shadow-sm">Packaged Product</span>` : ''}
                </div>
              </div>
              <div class="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-light-primary-container/35 via-light-surface-container-lowest to-light-secondary-container/35 dark:from-dark-primary-container/25 dark:via-dark-surface-container-low dark:to-dark-secondary-container/25">
                <div>
                  <p class="text-label-md text-light-primary dark:text-dark-primary font-semibold">${escapeHtml(analysis.category || 'Food Analysis')}</p>
                  <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">${escapeHtml(analysis.foodName)}</h1>
                  ${analysis.brand ? `<p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Brand: ${escapeHtml(analysis.brand)} ${analysis.barcode ? `· <span class="font-mono">${escapeHtml(analysis.barcode)}</span>` : ''}</p>` : ''}
                </div>
                <form id="serving-calc-form" class="flex items-center gap-2">
                  <label for="serving-grams-input" class="sr-only">Serving Quantity (g / ml)</label>
                  <input id="serving-grams-input" type="number" min="1" max="5000" step="1" value="${analysis.servingGrams || 100}" class="w-24 min-h-[44px] rounded-full text-center font-mono tabular-nums border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container" />
                  <span class="text-body-sm font-mono">g</span>
                  <button type="submit" class="min-h-[44px] px-4 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-md font-semibold">Update</button>
                  <button type="button" id="save-analysis-btn" class="min-h-[44px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-semibold inline-flex items-center gap-1.5 shadow-sm">
                    ${icon('bookmark', 'w-4 h-4')} Save
                  </button>
                </form>
              </div>
            </section>

            <!-- Macronutrients & Daily Value (Colourful Pastel Cards) -->
            <section class="rounded-xl glass-panel p-5 sm:p-6 shadow-ambient space-y-5">
              <div class="flex items-center justify-between">
                <h2 class="font-headline text-headline-sm">Macronutrients & Daily Value</h2>
                <span class="font-mono text-title-md font-bold text-calories tabular-nums">${formatNumber(n.caloriesKcal)} kcal</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div class="sm:col-span-5 h-48 flex items-center justify-center">
                  <canvas id="macro-doughnut-chart" aria-label="Macronutrient distribution chart"></canvas>
                </div>
                <div class="sm:col-span-7 grid grid-cols-2 gap-3">
                  <div class="p-3.5 rounded-lg bg-light-secondary-container/80 dark:bg-dark-secondary-container/45 border border-light-secondary/15">
                    <p class="text-label-sm text-light-on-secondary-container dark:text-dark-on-secondary-container">Carbohydrates</p>
                    <p class="font-mono text-headline-sm font-bold tabular-nums text-light-secondary dark:text-dark-secondary">${formatNumber(n.carbsG, 1)}g</p>
                    <p class="text-body-sm opacity-80">${pct.carbs ?? '—'}% DV</p>
                  </div>
                  <div class="p-3.5 rounded-lg bg-light-primary-container/80 dark:bg-dark-primary-container/45 border border-light-primary/15">
                    <p class="text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container">Protein</p>
                    <p class="font-mono text-headline-sm font-bold tabular-nums text-light-primary dark:text-dark-primary">${formatNumber(n.proteinG, 1)}g</p>
                    <p class="text-body-sm opacity-80">${pct.protein ?? '—'}% DV</p>
                  </div>
                  <div class="p-3.5 rounded-lg bg-alternatives-container dark:bg-teal-950/45 border border-alternatives/15">
                    <p class="text-label-sm text-on-alternatives-container dark:text-teal-200">Dietary Fibre</p>
                    <p class="font-mono text-headline-sm font-bold tabular-nums text-alternatives dark:text-teal-300">${formatNumber(n.fibreG, 1)}g</p>
                    <p class="text-body-sm opacity-80">Digestive support</p>
                  </div>
                  <div class="p-3.5 rounded-lg bg-moderation-container dark:bg-amber-950/45 border border-moderation/15">
                    <p class="text-label-sm text-on-moderation-container dark:text-amber-200">Sugar · Fat</p>
                    <p class="font-mono text-title-md font-bold tabular-nums text-moderation dark:text-amber-300">${formatNumber(n.sugarG, 1)}g · ${formatNumber(n.fatG, 1)}g</p>
                    <p class="text-body-sm opacity-80">${pct.fat ?? '—'}% Fat DV</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <!-- Right Column: Health Score Ring + Allergy Safety + Benefits/Concerns -->
          <div class="lg:col-span-5 space-y-6">
            <section class="rounded-xl bg-gradient-to-br from-light-primary-container/60 via-light-surface-container-lowest to-light-surface-container-lowest dark:from-dark-primary-container/35 dark:via-dark-surface-container-low dark:to-dark-surface-container-low border border-light-primary/20 p-5 shadow-ambient flex items-center gap-4">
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
                <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">Educational indicator — not a medical safety guarantee.</p>
              </div>
            </section>

            <!-- Contextual Allergy Confirmation -->
            <section aria-labelledby="allergy-q-heading" class="rounded-xl bg-concern-container/45 dark:bg-rose-950/35 border border-concern/30 p-5 space-y-3 shadow-ambient">
              <p class="text-label-sm text-concern font-semibold uppercase tracking-wide">Personalized Safety Check</p>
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

        <!-- Detailed Micronutrients (Colourful Grid) -->
        <section class="rounded-xl glass-panel p-5 shadow-ambient space-y-4">
          <h2 class="font-headline text-headline-sm">Vitamins, Minerals & Additional Nutrients</h2>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-body-sm tabular-nums">
            <div class="p-3.5 rounded-lg bg-moderation-container/70 dark:bg-amber-950/35">Sugar: <strong>${formatNumber(n.sugarG, 1)} g</strong></div>
            <div class="p-3.5 rounded-lg bg-alternatives-container/80 dark:bg-teal-950/35">Fibre: <strong>${formatNumber(n.fibreG, 1)} g</strong></div>
            <div class="p-3.5 rounded-lg bg-calories-container/75 dark:bg-orange-950/35">Sat. Fat: <strong>${formatNumber(n.saturatedFatG, 1)} g</strong></div>
            <div class="p-3.5 rounded-lg bg-concern-container/60 dark:bg-rose-950/35">Sodium: <strong>${formatNumber(n.sodiumMg, 1)} mg</strong></div>
            <div class="p-3.5 rounded-lg bg-light-secondary-container/70 dark:bg-dark-secondary-container/35">Potassium: <strong>${formatNumber(n.potassiumMg, 1)} mg</strong></div>
            <div class="p-3.5 rounded-lg bg-light-primary-container/70 dark:bg-dark-primary-container/35">Calcium: <strong>${formatNumber(n.calciumMg, 1)} mg</strong></div>
            <div class="p-3.5 rounded-lg bg-light-tertiary-container/70 dark:bg-dark-tertiary-container/35">Iron: <strong>${formatNumber(n.ironMg, 2)} mg</strong></div>
            <div class="p-3.5 rounded-lg bg-light-tertiary-container/70 dark:bg-dark-tertiary-container/35">Vitamin C: <strong>${formatNumber(n.vitaminCMg, 1)} mg</strong></div>
          </div>
        </section>

        <!-- Packaged Food Ingredients & Declared Allergens -->
        ${
          isPackaged || analysis.ingredientsText || analysis.declaredAllergens?.length
            ? `<section class="rounded-xl bg-gradient-to-br from-light-secondary-container/40 via-light-surface-container-lowest to-light-tertiary-container/40 dark:from-dark-secondary-container/25 dark:via-dark-surface-container-low dark:to-dark-tertiary-container/25 border border-light-secondary/20 p-5 shadow-ambient space-y-4">
                <h2 class="font-headline text-headline-sm">Packaged Food Ingredients & Allergen Warnings</h2>
                <div>
                  <p class="text-label-md mb-1">Ingredients</p>
                  <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(analysis.ingredientsText || 'Ingredient list not available from data source.')}</p>
                </div>
                <div>
                  <p class="text-label-md mb-1">Declared Allergens</p>
                  ${
                    analysis.declaredAllergens?.length
                      ? `<div class="flex flex-wrap gap-2">${analysis.declaredAllergens.map((a) => `<span class="px-3 py-1 rounded-full bg-concern-container text-on-concern-container text-label-md">${escapeHtml(a)}</span>`).join('')}</div>`
                      : `<p class="text-body-sm text-light-on-surface-variant">No allergen list declared by the data source (does not guarantee allergen-free).</p>`
                  }
                </div>
              </section>`
            : ''
        }
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'analysis', contentHtml });
    bindShellEvents(root, () => render());
    bindEvents();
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
          legend: {
            position: 'bottom',
            labels: { color: isDark ? '#E2E8F0' : '#1B1C1A' },
          },
        },
      },
    });
  }

  function bindEvents() {
    root.querySelector('#serving-calc-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const grams = Number(root.querySelector('#serving-grams-input').value) || 100;
      try {
        analysis = await api.recalculateServing({
          ...analysis,
          profileId: profile?.id,
          servingGrams: grams,
          allergyResponse,
        });
        setState({ currentAnalysis: analysis });
        announce(`Recalculated nutrition for ${grams} grams.`);
        render();
      } catch (err) {
        showToast(err.message || 'Could not recalculate serving.', 'error');
      }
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
