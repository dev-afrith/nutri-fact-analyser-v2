import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, getState, setState } from '../state/store.js';
import { foodImageWithFallback, skeletonCard, emptyState, errorState, profileFlag } from '../components/ui.js';
import { resolveFoodImage, isFallbackImage } from '../utils/imageResolver.js';
import { showToast } from '../components/feedback.js';
import { escapeHtml, formatNumber } from '../utils/a11y.js';
import { animateStaggerCards, initCardTilt } from '../animations/motion.js';

const CATEGORIES = ['All', 'Water', 'Beverages', 'Fruits', 'Vegetables', 'Grains', 'Dairy', 'Indian Foods', 'Cooked Meals', 'Packaged'];
const POPULAR_SEARCHES = ['Plain Drinking Water', 'Banana', 'Idli', 'Vegetable Biryani', 'Guava', 'Fanta', 'Coca-Cola'];
const RECENT_KEY = 'nfa_recent_searches';
const PAGE_CACHE = new Map(); // query+category+page → response, cleared on reload

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').slice(0, 5);
  } catch {
    return [];
  }
}

function saveRecentSearch(q) {
  if (!q || q.trim().length < 2) return;
  const clean = q.trim();
  const next = [clean, ...getRecentSearches().filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

export function renderExplorePage(root, navigate, queryParams = {}) {
  let activeCategory = queryParams.cat || 'All';
  let searchQuery = queryParams.q || '';
  let page = 0;
  let items = [];
  let hasMore = false;
  let loading = true;
  let errorMsg = '';
  let abortCtrl = null;
  let debounceTimer = null;

  function syncExploreUrl() {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (activeCategory && activeCategory !== 'All') params.set('cat', activeCategory);
    const qs = params.toString();
    const targetHash = qs ? `#explore?${qs}` : '#explore';
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }

  async function fetchFoods(append = false) {
    if (abortCtrl) abortCtrl.abort();
    const reqCtrl = new AbortController();
    abortCtrl = reqCtrl;
    loading = true;
    errorMsg = '';
    if (!append) renderList();

    try {
      const cat = activeCategory === 'All' ? '' : activeCategory;
      const cacheKey = `${searchQuery.trim()}|${cat}|${page}`;
      let res = PAGE_CACHE.get(cacheKey);
      if (!res) {
        res = searchQuery.trim()
          ? await api.searchFoods(searchQuery.trim(), cat, page, reqCtrl.signal)
          : await api.exploreFoods(cat, page, reqCtrl.signal);
        if (res && Array.isArray(res.items)) PAGE_CACHE.set(cacheKey, res);
      }

      if (reqCtrl.signal.aborted) return;
      const newItems = res.items || [];
      items = append ? [...items, ...newItems] : newItems;
      hasMore = Boolean(res.hasMore);
    } catch (err) {
      if (err.name === 'AbortError' || reqCtrl.signal.aborted) return;
      errorMsg = err.message || 'Unable to load foods.';
    } finally {
      if (!reqCtrl.signal.aborted) {
        loading = false;
        renderList();
      }
    }
  }

  function renderShell() {
    const contentHtml = `
      <div class="space-y-6">
        <div class="space-y-1">
          <h1 class="font-headline text-headline-lg">Explore Foods</h1>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            South Indian staples, everyday produce, and packaged products — with the numbers behind each one.
          </p>
        </div>

        <form id="explore-search-form" class="relative">
          <label for="explore-search" class="sr-only">Search foods</label>
          <span class="absolute left-4 top-1/2 -translate-y-1/2 text-light-outline">${icon('search', 'w-5 h-5')}</span>
          <input id="explore-search" type="search" autocomplete="off" value="${escapeHtml(searchQuery)}" placeholder="Search foods (e.g., Water, Banana, Vegetable Biryani, Fanta)..." class="w-full min-h-[48px] pl-12 pr-4 rounded-full border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-ambient" />
          <div id="explore-autocomplete" class="hidden absolute left-0 right-0 top-14 z-30 rounded-xl glass-panel shadow-ambient-lg overflow-hidden divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40"></div>
        </form>

        <!-- Recent & Popular Suggestions -->
        <div class="flex flex-wrap items-center gap-2">
          ${
            getRecentSearches().length
              ? `<span class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Recent:</span>
                 ${getRecentSearches()
                   .map((s) => `<button type="button" data-quick-q="${escapeHtml(s)}" class="px-3 py-1 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-label-sm hover:bg-light-primary-container dark:hover:bg-dark-primary-container">${escapeHtml(s)}</button>`)
                   .join('')}`
              : ''
          }
          <span class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Popular:</span>
          ${POPULAR_SEARCHES.map(
            (s) => `<button type="button" data-quick-q="${escapeHtml(s)}" class="text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant underline underline-offset-4 decoration-light-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface hover:decoration-light-primary">${escapeHtml(s)}</button>`
          ).join('')}
        </div>

        <div class="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          ${CATEGORIES.map(
            (cat) => `
            <button type="button" data-cat="${cat}" class="min-h-[38px] px-4 rounded-full text-label-md shrink-0 border transition-colors ${
              activeCategory === cat
                ? 'bg-light-on-surface dark:bg-dark-on-surface text-light-surface dark:text-dark-surface border-transparent'
                : 'bg-transparent border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-outline dark:hover:border-dark-outline'
            }">${cat}</button>`
          ).join('')}
        </div>

        <div id="explore-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"></div>
        <div id="explore-footer" class="text-center"></div>
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'explore', contentHtml });
    bindShellEvents(root, () => renderShell());

    const searchForm = root.querySelector('#explore-search-form');
    const searchInput = root.querySelector('#explore-search');
    const autoBox = root.querySelector('#explore-autocomplete');

    searchForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearTimeout(debounceTimer);
      autoBox?.classList.add('hidden');
      searchQuery = searchInput?.value || '';
      page = 0;
      syncExploreUrl();
      if (searchQuery.trim().length >= 2) {
        saveRecentSearch(searchQuery.trim());
      }
      await fetchFoods(false);
    });

    searchInput?.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      page = 0;
      syncExploreUrl();
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(async () => {
        await fetchFoods(false);
        if (searchQuery.trim().length >= 2 && items.length && autoBox && document.activeElement === searchInput) {
          autoBox.innerHTML = items.slice(0, 5).map((f) => `
            <button type="button" data-auto-pick="${escapeHtml(f.name)}" data-auto-id="${f.id || ''}" data-auto-pkg="${Boolean(f.packaged)}" data-auto-img="${escapeHtml(f.imageUrl || '')}" class="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
              <div class="w-10 h-10 rounded-md overflow-hidden shrink-0">${foodImageWithFallback(f.imageUrl, f.name, 'w-full h-full object-cover', false, { isPackaged: Boolean(f.packaged), category: f.category })}</div>
              <div class="min-w-0 flex-1">
                <p class="font-semibold text-body-sm truncate">${escapeHtml(f.name)}</p>
                <p class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">${escapeHtml(f.category || 'Food')}${f.brand ? ` · ${escapeHtml(f.brand)}` : ''}</p>
              </div>
              <span class="flex items-center gap-3 shrink-0">
                ${profileFlag(f, getActiveProfile())}
                <span class="font-mono text-label-sm tabular-nums">${formatNumber(f.caloriesPer100g)} kcal</span>
              </span>
            </button>`).join('');
          autoBox.classList.remove('hidden');
          autoBox.querySelectorAll('[data-auto-pick]').forEach((b) => {
            b.addEventListener('click', async () => {
              autoBox.classList.add('hidden');
              saveRecentSearch(b.dataset.autoPick);
              const profile = getActiveProfile();
              const analysis = await api.analyzeFood({
                profileId: profile?.id,
                foodName: b.dataset.autoPick,
                foodId: b.dataset.autoId ? Number(b.dataset.autoId) : null,
                isPackaged: b.dataset.autoPkg === 'true',
                imageUrl: b.dataset.autoImg || null,
                servingGrams: 100,
              });
              setState({ currentAnalysis: analysis });
              navigate('analysis');
            });
          });
        } else if (autoBox) {
          autoBox.classList.add('hidden');
        }
      }, 280);
    });

    document.addEventListener('click', (e) => {
      if (autoBox && !autoBox.contains(e.target) && e.target !== searchInput) {
        autoBox.classList.add('hidden');
      }
    });

    root.querySelectorAll('[data-quick-q]').forEach((btn) => {
      btn.addEventListener('click', () => {
        searchQuery = btn.dataset.quickQ;
        if (searchInput) searchInput.value = searchQuery;
        syncExploreUrl();
        saveRecentSearch(searchQuery);
        page = 0;
        fetchFoods(false);
      });
    });

    root.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        page = 0;
        syncExploreUrl();
        renderShell();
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
    const catDot = {
      Fruits: 'bg-calories', Vegetables: 'bg-light-primary', Grains: 'bg-moderation',
      Dairy: 'bg-light-secondary', 'Indian Foods': 'bg-alternatives', 'Cooked Meals': 'bg-light-tertiary',
      Packaged: 'bg-concern', Beverages: 'bg-light-secondary', Water: 'bg-light-secondary', Nuts: 'bg-calories',
    };
    grid.innerHTML = items
      .map(
        (f) => {
          const { token } = getState();
          const resolvedImg = resolveFoodImage(f.imageUrl, f.name, { isPackaged: Boolean(f.packaged), category: f.category });
          const isUnavailable = isFallbackImage(resolvedImg);
          const imgSourceText = isUnavailable
            ? 'Image unavailable'
            : f.imageUrl && f.imageUrl.startsWith('https://')
              ? 'External verified photo'
              : 'Reference photo';
          return `
      <article class="explore-card tilt-card cv-auto group rounded-xl glass-panel overflow-hidden shadow-ambient flex flex-col cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary dark:focus-visible:outline-dark-primary"
        data-analyze-food="${escapeHtml(f.name)}" data-food-id="${f.id || ''}" data-packaged="${Boolean(f.packaged)}" data-image="${escapeHtml(f.imageUrl || '')}"
        role="button" tabindex="0">
        <div class="relative ${isUnavailable ? 'h-32' : 'aspect-[4/3]'} overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
          ${foodImageWithFallback(f.imageUrl, f.name, 'w-full h-full object-cover group-hover:scale-105', false, { isPackaged: Boolean(f.packaged), category: f.category })}
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between gap-3">
          <div class="space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 text-label-md font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span class="w-1.5 h-1.5 rounded-full ${catDot[f.category] || 'bg-light-outline'}"></span>${escapeHtml(f.category || 'Food')}
            </span>
              ${profileFlag(f, getActiveProfile())}
            </div>
            <h2 class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">${escapeHtml(f.name)}</h2>
            ${f.brand ? `<p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">Brand: ${escapeHtml(f.brand)}</p>` : ''}
          </div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 font-mono text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <span>${formatNumber(f.caloriesPer100g)} kcal</span>
              <span class="text-light-outline-variant dark:text-dark-outline-variant">·</span>
              <span>P ${formatNumber(f.proteinPer100g, 1)}g</span>
            </div>
            <span class="inline-flex items-center gap-0.5 min-h-[32px] px-3 rounded-full bg-light-primary-container/80 dark:bg-dark-primary-container/60 text-light-on-primary-container dark:text-dark-on-primary-container text-label-md font-semibold shrink-0 transition-colors group-hover:bg-light-primary-container dark:group-hover:bg-dark-primary-container">
              ${token ? 'Analyse' : 'Sign in'}
              ${icon('chevron-right', 'w-3.5 h-3.5')}
            </span>
          </div>
        </div>
      </article>`;
        }
      )
      .join('');

    animateStaggerCards('.explore-card', grid);
    initCardTilt('.tilt-card', grid);
    grid.querySelectorAll('[data-analyze-food]').forEach((el) => {
      const run = async () => {
        if (searchQuery.trim().length >= 2) saveRecentSearch(searchQuery.trim());
        const profile = getActiveProfile();
        try {
          const analysis = await api.analyzeFood({
            profileId: profile?.id,
            foodName: el.dataset.analyzeFood,
            foodId: el.dataset.foodId ? Number(el.dataset.foodId) : null,
            isPackaged: el.dataset.packaged === 'true',
            imageUrl: el.dataset.image || null,
            servingGrams: 100,
          });
          setState({ currentAnalysis: analysis });
          navigate('analysis');
        } catch (err) {
          showToast(err.message || 'Could not analyse food.', 'error');
        }
      };
      el.addEventListener('click', run);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          run();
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
