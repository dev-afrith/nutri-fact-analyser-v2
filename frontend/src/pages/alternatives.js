import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, getState } from '../state/store.js';
import { suitabilityBadge, sourceBadge, foodImageWithFallback, skeletonCard, emptyState, errorState } from '../components/ui.js';
import { showToast } from '../components/feedback.js';
import { escapeHtml, formatNumber } from '../utils/a11y.js';

export function renderAlternativesPage(root, navigate) {
  let compareChart = null;
  const profile = getActiveProfile();
  const analysis = getState().currentAnalysis;
  let alternatives = [];
  let loading = true;
  let errorMsg = '';

  if (!analysis) {
    const contentHtml = emptyState({
      iconName: 'swap',
      title: 'Select a food first',
      description: 'Analyse a food item first so we can match comparable nutrients and respect your health restrictions.',
      actionLabel: 'Scan a Food',
      actionHref: 'scanner',
    });
    root.innerHTML = renderAppShell({ activeRoute: 'alternatives', contentHtml });
    bindShellEvents(root, () => renderAlternativesPage(root, navigate));
    return () => {};
  }

  async function loadAlternatives() {
    loading = true;
    errorMsg = '';
    render();
    try {
      const res = await api.getAlternatives({
        profileId: profile?.id,
        foodName: analysis.foodName,
        category: analysis.category,
        servingGrams: analysis.servingGrams || 100,
        nutrients: analysis.nutrients,
        allergyResponse: analysis.allergyResponse,
      });
      alternatives = res.alternatives || [];
    } catch (err) {
      errorMsg = err.message || 'Unable to compute personalized alternatives.';
    } finally {
      loading = false;
      render();
    }
  }

  function render() {
    if (compareChart) {
      compareChart.destroy();
      compareChart = null;
    }

    const orig = analysis.nutrients || {};

    let bodyHtml = '';
    if (loading) {
      bodyHtml = `<div class="grid grid-cols-1 md:grid-cols-2 gap-5">${skeletonCard(4)}</div>`;
    } else if (errorMsg) {
      bodyHtml = errorState({ message: errorMsg, retryId: 'alt-retry' });
    } else if (!alternatives.length) {
      bodyHtml = emptyState({
        iconName: 'alert',
        title: 'No suitable alternatives found',
        description: 'Based on your active allergies, dislikes, and dietary restrictions, no reliable comparable alternatives could be matched.',
        actionLabel: 'Back to Analysis',
        actionHref: 'analysis',
      });
    } else {
      bodyHtml = `
        <!-- Comparison Chart -->
        <section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient space-y-3">
          <h2 class="font-headline text-headline-sm">Nutrient Comparison (Original vs Recommended Equivalents)</h2>
          <div class="h-64">
            <canvas id="alt-compare-chart" aria-label="Nutrient comparison bar chart"></canvas>
          </div>
        </section>

        <!-- Alternative Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
          ${alternatives
            .map(
              (alt, idx) => `
            <article class="tilt-card group rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 overflow-hidden shadow-ambient flex flex-col">
              <div class="relative aspect-[16/10] overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                ${foodImageWithFallback(alt.imageUrl, alt.foodName, 'w-full h-full object-cover group-hover:scale-105')}
                <div class="absolute top-3 left-3">${suitabilityBadge(alt.suitabilityStatus || 'SUITABLE')}</div>
                <div class="absolute top-3 right-3">${sourceBadge(alt.dataSource)}</div>
              </div>
              <div class="p-5 flex-1 flex flex-col justify-between gap-4">
                <div class="space-y-2">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="text-label-sm text-alternatives font-semibold">Equivalent Serving: <span class="font-mono tabular-nums">${formatNumber(alt.equivalentServingGrams)} g</span></p>
                      <h3 class="font-headline text-headline-sm">${escapeHtml(alt.foodName)}</h3>
                    </div>
                    <span class="px-2.5 py-1 rounded-full bg-alternatives-container text-on-alternatives-container font-mono text-label-sm tabular-nums">${Math.round((alt.similarityScore || 0) * 100)}% match</span>
                  </div>
                  <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(alt.reason)}</p>
                </div>

                <div class="grid grid-cols-4 gap-2 text-center font-mono text-body-sm tabular-nums">
                  <div class="p-2 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">
                    <p class="text-label-sm opacity-75">kcal</p>
                    <p class="font-bold">${formatNumber(alt.nutrients?.caloriesKcal)}</p>
                  </div>
                  <div class="p-2 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">
                    <p class="text-label-sm opacity-75">Prot</p>
                    <p class="font-bold">${formatNumber(alt.nutrients?.proteinG, 1)}g</p>
                  </div>
                  <div class="p-2 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">
                    <p class="text-label-sm opacity-75">Carb</p>
                    <p class="font-bold">${formatNumber(alt.nutrients?.carbsG, 1)}g</p>
                  </div>
                  <div class="p-2 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">
                    <p class="text-label-sm opacity-75">Fibre</p>
                    <p class="font-bold">${formatNumber(alt.nutrients?.fibreG, 1)}g</p>
                  </div>
                </div>

                <div class="flex items-center justify-between pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                  <button type="button" data-save-alt="${idx}" class="min-h-[44px] px-4 py-2 rounded-full bg-alternatives-container text-on-alternatives-container text-label-md font-semibold inline-flex items-center gap-1.5 hover:opacity-90">
                    ${icon('bookmark', 'w-4 h-4')} Save Alternative
                  </button>
                  <span class="text-body-sm font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    ${(() => {
                      const dCal = Math.round((alt.nutrients?.caloriesKcal || 0) - (orig.caloriesKcal || 0));
                      const dFib = ((alt.nutrients?.fibreG || 0) - (orig.fibreG || 0)).toFixed(1);
                      return `${dCal >= 0 ? '+' : ''}${dCal} kcal · ${Number(dFib) >= 0 ? '+' : ''}${dFib}g fibre`;
                    })()}
                  </span>
                </div>
              </div>
            </article>`
            )
            .join('')}
        </div>
      `;
    }

    const contentHtml = `
      <div class="space-y-6">
        <div class="rounded-xl bg-gradient-to-r from-alternatives-container via-light-primary-container/60 to-light-tertiary-container/40 dark:from-teal-950/50 dark:via-dark-primary-container/30 dark:to-dark-tertiary-container/30 border border-alternatives/20 p-5 sm:p-6 shadow-ambient flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <a href="#analysis" class="inline-flex items-center gap-1.5 text-label-md text-alternatives dark:text-teal-300 font-semibold mb-1">${icon('arrow-left', 'w-4 h-4')} Back to Analysis</a>
            <h1 class="font-headline text-headline-lg">Alternatives for ${escapeHtml(analysis.foodName)}</h1>
            <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Matched for comparable nutrients while respecting ${escapeHtml(profile?.fullName || 'your')}'s health conditions, allergies, and preferences.
            </p>
          </div>
          <div class="w-24 h-20 rounded-lg overflow-hidden shrink-0 shadow-sm border border-white/50">
            ${foodImageWithFallback(analysis.imageUrl, analysis.foodName, 'w-full h-full object-cover', true)}
          </div>
        </div>
        ${bodyHtml}
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'alternatives', contentHtml });
    bindShellEvents(root, () => render());

    root.querySelector('#alt-retry')?.addEventListener('click', loadAlternatives);
    root.querySelectorAll('[data-save-alt]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!profile) return;
        const alt = alternatives[Number(btn.dataset.saveAlt)];
        try {
          await api.saveAlternative(profile.id, {
            originalFoodName: analysis.foodName,
            alternativeFoodName: alt.foodName,
            equivalentServingGrams: alt.equivalentServingGrams,
            reason: alt.reason,
            dataSource: alt.dataSource,
            imageUrl: alt.imageUrl,
          });
          showToast(`Saved ${alt.foodName} to your alternatives!`, 'success');
        } catch (err) {
          showToast(err.message || 'Could not save alternative.', 'error');
        }
      });
    });

    if (alternatives.length) {
      mountComparisonChart(orig, alternatives);
    }
  }

  async function mountComparisonChart(orig, alts) {
    const canvas = root.querySelector('#alt-compare-chart');
    if (!canvas) return;
    const { Chart, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } = await import('chart.js');
    Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

    const labels = [analysis.foodName, ...alts.slice(0, 4).map((a) => a.foodName)];
    const proteinData = [orig.proteinG || 0, ...alts.slice(0, 4).map((a) => a.nutrients?.proteinG || 0)];
    const fibreData = [orig.fibreG || 0, ...alts.slice(0, 4).map((a) => a.nutrients?.fibreG || 0)];

    const isDark = document.documentElement.classList.contains('dark');
    const tickColor = isDark ? '#CBD5E1' : '#3D4A42';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(109, 122, 114, 0.16)';

    compareChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          { label: 'Protein (g)', data: proteinData, backgroundColor: isDark ? '#68DBA9' : '#006948', borderRadius: 6 },
          { label: 'Fibre (g)', data: fibreData, backgroundColor: isDark ? '#2DD4BF' : '#0F766E', borderRadius: 6 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: tickColor } },
        },
        scales: {
          x: { ticks: { color: tickColor }, grid: { color: gridColor } },
          y: { ticks: { color: tickColor }, grid: { color: gridColor } },
        },
      },
    });
  }

  loadAlternatives();
  return () => {
    if (compareChart) compareChart.destroy();
  };
}
