import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, setState } from '../state/store.js';
import { suitabilityBadge, sourceBadge, foodImageWithFallback, skeletonCard, emptyState, errorState } from '../components/ui.js';
import { showToast, showConfirmDialog } from '../components/feedback.js';
import { escapeHtml, formatNumber } from '../utils/a11y.js';

export function renderHistoryPage(root, navigate) {
  const profile = getActiveProfile();
  let tab = 'scans'; // 'scans' | 'alternatives'
  let search = '';
  let suitability = '';
  let category = '';
  let items = [];
  let savedAlts = [];
  let loading = true;
  let errorMsg = '';

  async function loadData() {
    if (!profile) {
      loading = false;
      render();
      return;
    }
    loading = true;
    errorMsg = '';
    render();
    try {
      if (tab === 'scans') {
        const res = await api.getHistory(profile.id, { search, suitability, category });
        items = res.items || [];
      } else {
        const res = await api.getSavedAlternatives(profile.id);
        savedAlts = res.items || [];
      }
    } catch (err) {
      errorMsg = err.message || 'Could not load history.';
    } finally {
      loading = false;
      render();
    }
  }

  function render() {
    let bodyHtml = '';
    if (!profile) {
      bodyHtml = emptyState({
        iconName: 'profile',
        title: 'No active health profile',
        description: 'Complete onboarding to view scan history for each family member.',
        actionLabel: 'Complete Onboarding',
        actionHref: 'onboarding',
      });
    } else if (loading) {
      bodyHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">${skeletonCard(3)}</div>`;
    } else if (errorMsg) {
      bodyHtml = errorState({ message: errorMsg, retryId: 'hist-retry' });
    } else if (tab === 'scans') {
      bodyHtml = items.length
        ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            ${items
              .map(
                (item) => `
              <article class="tilt-card group rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 overflow-hidden shadow-ambient flex flex-col">
                <div class="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                  ${foodImageWithFallback(item.imageUrl, item.foodName, 'w-full h-full object-cover group-hover:scale-105', false, { isPackaged: Boolean(item.packaged), category: item.category })}
                  <div class="absolute top-2.5 left-2.5">${suitabilityBadge(item.suitabilityStatus)}</div>
                  <div class="absolute top-2.5 right-2.5">${sourceBadge(item.dataSource)}</div>
                </div>
                <div class="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h2 class="font-headline text-title-md">${escapeHtml(item.foodName)}</h2>
                    <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      ${escapeHtml(item.servingDescription || `${item.servingGrams} g`)} · ${new Date(item.scannedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div class="flex items-center justify-between text-body-sm font-mono tabular-nums">
                    <span class="text-calories font-semibold">${formatNumber(item.caloriesKcal)} kcal</span>
                    <span>P ${formatNumber(item.proteinG, 1)}g · C ${formatNumber(item.carbsG, 1)}g</span>
                  </div>
                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                    <button type="button" data-open-scan="${item.id}" class="min-h-[40px] px-3.5 py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-md font-semibold">Open</button>
                    <button type="button" data-reanalyze="${escapeHtml(item.foodName)}" class="min-h-[40px] px-3.5 py-1.5 rounded-full border border-light-outline-variant text-label-md inline-flex items-center gap-1">${icon('refresh', 'w-3.5 h-3.5')} Reanalyse</button>
                    <button type="button" data-del-scan="${item.id}" class="min-h-[40px] min-w-[40px] rounded-full text-concern hover:bg-concern-container flex items-center justify-center" aria-label="Delete scan">${icon('trash', 'w-4 h-4')}</button>
                  </div>
                </div>
              </article>`
              )
              .join('')}
          </div>`
        : emptyState({
            iconName: 'history',
            title: 'No saved scans match your filters',
            description: 'Scan a food or clear your search filters to view your history.',
            actionLabel: 'Scan Food',
            actionHref: 'scanner',
          });
    } else {
      bodyHtml = savedAlts.length
        ? `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${savedAlts
              .map(
                (a) => `
              <article class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 p-4 shadow-ambient space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-label-sm text-alternatives font-semibold">Swap for ${escapeHtml(a.originalFoodName)}</span>
                  ${sourceBadge(a.dataSource)}
                </div>
                <h2 class="font-headline text-title-md">${escapeHtml(a.alternativeFoodName)} (${formatNumber(a.equivalentServingGrams)} g)</h2>
                <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(a.reason)}</p>
              </article>`
              )
              .join('')}
          </div>`
        : emptyState({
            iconName: 'swap',
            title: 'No saved alternatives yet',
            description: 'Save recommended alternatives from any food analysis to access them quickly here.',
          });
    }

    const contentHtml = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 class="font-headline text-headline-lg">Scan History</h1>
            <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Showing records for <strong class="text-light-primary dark:text-dark-primary">${escapeHtml(profile?.fullName || 'Active Profile')}</strong>
            </p>
          </div>
          <div class="flex gap-2">
            <button type="button" data-hist-tab="scans" class="min-h-[44px] px-4 py-2 rounded-full text-label-md font-semibold ${tab === 'scans' ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary' : 'border border-light-outline-variant'}">Scanned Foods</button>
            <button type="button" data-hist-tab="alternatives" class="min-h-[44px] px-4 py-2 rounded-full text-label-md font-semibold ${tab === 'alternatives' ? 'bg-alternatives text-on-alternatives' : 'border border-light-outline-variant'}">Saved Alternatives</button>
          </div>
        </div>

        ${
          tab === 'scans'
            ? `<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input id="hist-search" type="search" value="${escapeHtml(search)}" placeholder="Search scan history..." aria-label="Search scan history" class="min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low" />
                <select id="hist-suitability" aria-label="Filter by suitability" class="min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
                  <option value="">All Suitability</option>
                  <option value="SUITABLE" ${suitability === 'SUITABLE' ? 'selected' : ''}>Generally Suitable</option>
                  <option value="MODERATION" ${suitability === 'MODERATION' ? 'selected' : ''}>Consume in Moderation</option>
                  <option value="AVOID" ${suitability === 'AVOID' ? 'selected' : ''}>Avoid / Allergy</option>
                </select>
                <button type="button" id="hist-apply-btn" class="min-h-[44px] px-5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-semibold">Apply Filters</button>
              </div>`
            : ''
        }

        ${bodyHtml}
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'history', contentHtml });
    bindShellEvents(root, () => render());

    root.querySelectorAll('[data-hist-tab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.histTab;
        loadData();
      });
    });

    root.querySelector('#hist-apply-btn')?.addEventListener('click', () => {
      search = root.querySelector('#hist-search')?.value || '';
      suitability = root.querySelector('#hist-suitability')?.value || '';
      loadData();
    });

    root.querySelector('#hist-retry')?.addEventListener('click', loadData);

    root.querySelectorAll('[data-open-scan]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          const detail = await api.getScanById(b.dataset.openScan, profile.id);
          setState({ currentAnalysis: detail });
          navigate('analysis');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    root.querySelectorAll('[data-reanalyze]').forEach((b) => {
      b.addEventListener('click', async () => {
        try {
          const fresh = await api.analyzeFood({
            profileId: profile.id,
            foodName: b.dataset.reanalyze,
            servingGrams: 100,
          });
          setState({ currentAnalysis: fresh });
          showToast('Reanalysed with latest profile rules.', 'info');
          navigate('analysis');
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    root.querySelectorAll('[data-del-scan]').forEach((b) => {
      b.addEventListener('click', async () => {
        const ok = await showConfirmDialog({
          title: 'Delete scan record?',
          message: 'This saved scan snapshot will be permanently removed from this profile.',
          confirmText: 'Delete',
          danger: true,
        });
        if (!ok) return;
        try {
          await api.deleteScan(b.dataset.delScan, profile.id);
          showToast('Scan deleted.', 'info');
          loadData();
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });
  }

  loadData();
  return () => {};
}
