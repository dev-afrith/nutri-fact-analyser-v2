import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, setState } from '../state/store.js';
import { foodImageWithFallback, sourceBadge, skeletonCard, emptyState, errorState } from '../components/ui.js';
import { showToast } from '../components/feedback.js';
import { escapeHtml, formatNumber } from '../utils/a11y.js';
import { animateStaggerCards, initCardTilt } from '../animations/motion.js';

const CATEGORIES = ['All', 'Water', 'Beverages', 'Fruits', 'Vegetables', 'Grains', 'Dairy', 'Indian Foods', 'Cooked Meals', 'Packaged'];

export function renderExplorePage(root, navigate, queryParams = {}) {
  let activeCategory = 'All';
  let searchQuery = queryParams.q || '';
  let page = 0;
  let items = [];
  let hasMore = false;
  let loading = true;
  let errorMsg = '';
  let abortCtrl = null;
  let debounceTimer = null;

  async function fetchFoods(append = false) {
    if (abortCtrl) abortCtrl.abort();
    abortCtrl = new AbortController();
    loading = true;
    errorMsg = '';
    if (!append) renderList();

    try {
      const cat = activeCategory === 'All' ? '' : activeCategory;
      const res = searchQuery.trim()
        ? await api.searchFoods(searchQuery.trim(), cat, page, abortCtrl.signal)
        : await api.exploreFoods(cat, page, abortCtrl.signal);

      const newItems = res.items || [];
      items = append ? [...items, ...newItems] : newItems;
      hasMore = Boolean(res.hasMore);
    } catch (err) {
      if (err.name === 'AbortError') return;
      errorMsg = err.message || 'Unable to load foods.';
    } finally {
      loading = false;
      renderList();
    }
  }

  function renderShell() {
    const contentHtml = `
      <div class="space-y-6">
        <div class="space-y-1">
          <h1 class="font-headline text-headline-lg">Explore Foods</h1>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Discover natural foods, regional Indian meals, and packaged items with verified nutritional profiles.
          </p>
        </div>

        <div class="relative">
          <label for="explore-search" class="sr-only">Search foods</label>
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-light-outline">${icon('search', 'w-5 h-5')}</span>
          <input id="explore-search" type="search" value="${escapeHtml(searchQuery)}" placeholder="Search foods (e.g., Banana, Idli, Ragi, Almond)..." class="w-full min-h-[48px] pl-12 pr-4 rounded-full border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-ambient" />
        </div>

        <div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          ${CATEGORIES.map(
            (cat) => `
            <button type="button" data-cat="${cat}" class="min-h-[40px] px-4 py-1.5 rounded-full text-label-md shrink-0 border transition-colors ${
              activeCategory === cat
                ? 'bg-alternatives text-on-alternatives border-transparent'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
            }">${cat}</button>`
          ).join('')}
        </div>

        <div id="explore-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"></div>
        <div id="explore-footer" class="text-center"></div>
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'explore', contentHtml });
    bindShellEvents(root, () => renderShell());

    root.querySelector('#explore-search')?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      page = 0;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => fetchFoods(false), 300);
    });

    root.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        page = 0;
        renderShell();
        fetchFoods(false);
      });
    });

    fetchFoods(false);
  }

  function renderList() {
    const grid = root.querySelector('#explore-grid');
    const footer = root.querySelector('#explore-footer');
    if (!grid) return;

    if (loading && !items.length) {
      grid.innerHTML = skeletonCard(6);
      footer.innerHTML = '';
      return;
    }

    if (errorMsg) {
      grid.className = 'block';
      grid.innerHTML = errorState({ message: errorMsg, retryId: 'explore-retry' });
      grid.querySelector('#explore-retry')?.addEventListener('click', () => fetchFoods(false));
      footer.innerHTML = '';
      return;
    }

    if (!items.length) {
      grid.className = 'block';
      grid.innerHTML = emptyState({
        iconName: 'search',
        title: 'No matching foods found',
        description: 'Try another search term or scan a food directly with the AI Food Scanner.',
        actionLabel: 'Open Scanner',
        actionHref: 'scanner',
      });
      footer.innerHTML = '';
      return;
    }

    grid.className = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5';
    const catAccent = {
      Water: 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container',
      Beverages: 'bg-alternatives-container text-on-alternatives-container dark:bg-teal-950/70 dark:text-teal-200',
      Fruits: 'bg-calories-container text-on-calories-container dark:bg-orange-950/70 dark:text-orange-200',
      Vegetables: 'bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container',
      Grains: 'bg-moderation-container text-on-moderation-container dark:bg-amber-950/70 dark:text-amber-200',
      Dairy: 'bg-light-secondary-container text-light-on-secondary-container dark:bg-dark-secondary-container dark:text-dark-on-secondary-container',
      'Indian Foods': 'bg-alternatives-container text-on-alternatives-container dark:bg-teal-950/70 dark:text-teal-200',
      'Cooked Meals': 'bg-light-tertiary-container text-light-on-tertiary-container dark:bg-dark-tertiary-container dark:text-dark-on-tertiary-container',
      Packaged: 'bg-concern-container text-on-concern-container dark:bg-rose-950/70 dark:text-rose-200',
    };
    grid.innerHTML = items
      .map(
        (f) => `
      <article class="explore-card tilt-card group rounded-xl glass-panel overflow-hidden shadow-ambient flex flex-col">
        <div class="relative aspect-[4/3] overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
          ${foodImageWithFallback(f.imageUrl, f.name, 'w-full h-full object-cover group-hover:scale-105', false, { isPackaged: Boolean(f.packaged), category: f.category })}
          <div class="absolute top-2.5 right-2.5">${sourceBadge(f.dataSource)}</div>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div class="space-y-1">
            <span class="inline-block px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${catAccent[f.category] || 'bg-alternatives-container text-on-alternatives-container dark:bg-teal-950/70 dark:text-teal-200'}">${escapeHtml(f.category || 'Food')}</span>
            <h2 class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">${escapeHtml(f.name)}</h2>
            ${f.brand ? `<p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">Brand: ${escapeHtml(f.brand)}</p>` : ''}
          </div>
          <div class="flex items-center justify-between text-body-sm font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>${formatNumber(f.caloriesPer100g)} kcal/100g</span>
            <span>P: ${formatNumber(f.proteinPer100g, 1)}g</span>
          </div>
          <button type="button" data-analyze-food="${escapeHtml(f.name)}" data-food-id="${f.id || ''}" data-packaged="${Boolean(f.packaged)}" data-image="${escapeHtml(f.imageUrl || '')}" class="w-full min-h-[44px] rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-semibold hover:opacity-90">
            View Analysis
          </button>
        </div>
      </article>`
      )
      .join('');

    animateStaggerCards('.explore-card', grid);
    initCardTilt('.tilt-card', grid);
    grid.querySelectorAll('[data-analyze-food]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const profile = getActiveProfile();
        try {
          const analysis = await api.analyzeFood({
            profileId: profile?.id,
            foodName: btn.dataset.analyzeFood,
            foodId: btn.dataset.foodId ? Number(btn.dataset.foodId) : null,
            isPackaged: btn.dataset.packaged === 'true',
            imageUrl: btn.dataset.image || null,
            servingGrams: 100,
          });
          setState({ currentAnalysis: analysis });
          navigate('analysis');
        } catch (err) {
          showToast(err.message || 'Could not analyse food.', 'error');
        }
      });
    });

    footer.innerHTML = hasMore
      ? `<button type="button" id="explore-load-more" class="min-h-[44px] px-6 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-lg hover:bg-light-surface-container-low">Load More</button>`
      : '';
    footer.querySelector('#explore-load-more')?.addEventListener('click', () => {
      page++;
      fetchFoods(true);
    });
  }

  renderShell();
  return () => {
    if (abortCtrl) abortCtrl.abort();
    clearTimeout(debounceTimer);
  };
}
