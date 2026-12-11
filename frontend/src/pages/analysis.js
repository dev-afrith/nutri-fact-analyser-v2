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

    const contentHtml = `
      <div class="space-y-6">
        <!-- Header & Food Identity -->
        <section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 overflow-hidden shadow-ambient">
          <div class="grid grid-cols-1 md:grid-cols-12">
            <div class="md:col-span-5 relative min-h-[240px] overflow-hidden group bg-light-surface-container dark:bg-dark-surface-container">
              ${foodImageWithFallback(analysis.imageUrl, analysis.foodName, 'w-full h-full object-cover group-hover:scale-105', true)}
              <div class="absolute top-3 left-3">${sourceBadge(analysis.dataSource)}</div>
            </div>
            <div class="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div class="space-y-2">
                <div class="flex flex-wrap items-center gap-2">
                  ${suitabilityBadge(analysis.suitabilityStatus)}
                  ${isPackaged ? `<span class="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-label-sm">Packaged Product</span>` : ''}
                </div>
                <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">${escapeHtml(analysis.foodName)}</h1>
                ${analysis.brand ? `<p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Brand: ${escapeHtml(analysis.brand)} ${analysis.barcode ? `· <span class="font-mono">${escapeHtml(analysis.barcode)}</span>` : ''}</p>` : ''}
                <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(analysis.suitabilityReason || '')}</p>
              </div>

              <!-- Serving Size Calculator -->
              <form id="serving-calc-form" class="flex flex-wrap items-end gap-3 pt-3 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                <div>
                  <label for="serving-grams-input" class="block text-label-sm mb-1">Serving Quantity (g / ml)</label>
                  <input id="serving-grams-input" type="number" min="1" max="5000" step="1" value="${analysis.servingGrams || 100}" class="w-32 min-h-[44px] rounded-DEFAULT font-mono tabular-nums border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container" />
                </div>
                <button type="submit" class="min-h-[44px] px-5 py-2 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-md font-semibold">
                  Recalculate
                </button>
                <button type="button" id="save-analysis-btn" class="min-h-[44px] px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-semibold inline-flex items-center gap-2 ml-auto">
                  ${icon('bookmark', 'w-4 h-4')} Save Analysis
                </button>
              </form>
            </div>
          </div>
        </section>

        <!-- Contextual Allergy Confirmation -->
        <section aria-labelledby="allergy-q-heading" class="rounded-xl bg-concern-container/40 dark:bg-rose-950/30 border border-concern/30 p-5 space-y-3">
          <div class="flex items-start gap-3">
            ${icon('shield-alert', 'w-6 h-6 text-concern shrink-0 mt-0.5')}
            <div class="flex-1 space-y-2">
              <h2 id="allergy-q-heading" class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                Are you allergic to ${escapeHtml(analysis.foodName)}?
              </h2>
              <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Confirming helps us check safety restrictions accurately. Absence of a reported allergy does not guarantee medical safety for other conditions.
              </p>
              <div class="flex flex-wrap gap-2 pt-1">
                ${[
                  { id: 'YES', label: 'Yes, I am allergic' },
                  { id: 'NO', label: 'No' },
                  { id: 'NOT_SURE', label: 'Not sure' },
                ]
                  .map(
                    (opt) => `
                  <button type="button" data-allergy-ans="${opt.id}" class="min-h-[44px] px-4 py-2 rounded-full text-label-md font-semibold border transition-colors ${
                      allergyResponse === opt.id
                        ? 'bg-concern text-on-concern border-transparent'
                        : 'bg-light-surface-container-lowest dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                    }">${opt.label}</button>`
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </section>

        <!-- Macro Summary + Chart.js + Explainable Health Score -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section class="lg:col-span-7 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient space-y-4">
            <h2 class="font-headline text-headline-sm">Macronutrient Breakdown</h2>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div class="p-3 rounded-md bg-calories-container dark:bg-orange-950/40">
                <p class="text-label-sm text-on-calories-container dark:text-orange-200">Calories</p>
                <p class="font-mono text-headline-sm tabular-nums text-calories dark:text-orange-300">${formatNumber(n.caloriesKcal)}</p>
                <p class="text-body-sm text-on-calories-container/80 dark:text-orange-200/80">kcal (${pct.calories ?? '—'}%)</p>
              </div>
              <div class="p-3 rounded-md bg-light-primary-container dark:bg-dark-primary-container/50">
                <p class="text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container">Protein</p>
                <p class="font-mono text-headline-sm tabular-nums text-light-primary dark:text-dark-primary">${formatNumber(n.proteinG, 1)}g</p>
                <p class="text-body-sm opacity-80">${pct.protein ?? '—'}% DV</p>
              </div>
              <div class="p-3 rounded-md bg-light-secondary-container dark:bg-dark-secondary-container/50">
                <p class="text-label-sm text-light-on-secondary-container dark:text-dark-on-secondary-container">Carbs</p>
                <p class="font-mono text-headline-sm tabular-nums text-light-secondary dark:text-dark-secondary">${formatNumber(n.carbsG, 1)}g</p>
                <p class="text-body-sm opacity-80">${pct.carbs ?? '—'}% DV</p>
              </div>
              <div class="p-3 rounded-md bg-light-tertiary-container dark:bg-dark-tertiary-container/50">
                <p class="text-label-sm text-light-on-tertiary-container dark:text-dark-on-tertiary-container">Fat</p>
                <p class="font-mono text-headline-sm tabular-nums text-light-tertiary dark:text-dark-tertiary">${formatNumber(n.fatG, 1)}g</p>
                <p class="text-body-sm opacity-80">${pct.fat ?? '—'}% DV</p>
              </div>
            </div>
            <div class="h-56 flex items-center justify-center">
              <canvas id="macro-doughnut-chart" aria-label="Macronutrient distribution chart"></canvas>
            </div>
          </section>

          <section class="lg:col-span-5 rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient flex flex-col justify-between gap-4">
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h2 class="font-headline text-headline-sm">Explainable Nutrient Score</h2>
                <span class="font-mono text-headline-md font-bold text-light-primary dark:text-dark-primary tabular-nums">
                  ${analysis.healthScore !== null && analysis.healthScore !== undefined ? `${analysis.healthScore}/100` : 'N/A'}
                </span>
              </div>
              <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${escapeHtml(analysis.healthScoreExplanation || 'Score reflects nutrient density, fibre, sugar, and sodium balance — not a medical safety guarantee.')}
              </p>
            </div>

            <div class="space-y-2">
              <h3 class="text-label-md text-light-primary dark:text-dark-primary">Highlights & Benefits</h3>
              <ul class="text-body-sm space-y-1 list-disc list-inside text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${(analysis.benefits || ['Provides natural energy and dietary nutrients']).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
              </ul>
              ${
                analysis.concerns?.length
                  ? `<h3 class="text-label-md text-concern pt-2">Potential Concerns</h3>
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

        <!-- Detailed Micronutrients & Sugar/Sodium/Fibre -->
        <section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient space-y-4">
          <h2 class="font-headline text-headline-sm">Detailed Nutrients, Vitamins & Minerals</h2>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-body-sm tabular-nums">
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Sugar: <strong>${formatNumber(n.sugarG, 1)} g</strong></div>
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Fibre: <strong>${formatNumber(n.fibreG, 1)} g</strong></div>
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Sat. Fat: <strong>${formatNumber(n.saturatedFatG, 1)} g</strong></div>
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Sodium: <strong>${formatNumber(n.sodiumMg, 1)} mg</strong></div>
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Potassium: <strong>${formatNumber(n.potassiumMg, 1)} mg</strong></div>
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Calcium: <strong>${formatNumber(n.calciumMg, 1)} mg</strong></div>
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Iron: <strong>${formatNumber(n.ironMg, 2)} mg</strong></div>
            <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">Vitamin C: <strong>${formatNumber(n.vitaminCMg, 1)} mg</strong></div>
          </div>
        </section>

        <!-- Packaged Food Ingredients & Declared Allergens -->
        ${
          isPackaged || analysis.ingredientsText || analysis.declaredAllergens?.length
            ? `<section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient space-y-4">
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
    macroChart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['Protein (g)', 'Carbs (g)', 'Fat (g)'],
        datasets: [
          {
            data: [n.proteinG || 0, n.carbsG || 0, n.fatG || 0],
            backgroundColor: ['#006948', '#006398', '#712AE2'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: { legend: { position: 'bottom' } },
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
