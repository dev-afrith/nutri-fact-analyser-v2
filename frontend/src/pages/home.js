import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { getActiveProfile, getState, setState } from '../state/store.js';
import { api } from '../services/api.js';
import { mountHydrationBottle } from '../three/hydrationBottle.js';
import { animateStaggerCards, initCardTilt, initMagneticButtons } from '../animations/motion.js';
import { suitabilityBadge, sourceBadge, foodImageWithFallback, emptyState, skeletonCard } from '../components/ui.js';
import { showToast } from '../components/feedback.js';
import { announce, escapeHtml, formatNumber } from '../utils/a11y.js';

const DAILY_TIPS = [
  'Pair iron-rich plant foods like spinach or lentils with vitamin C (lemon, amla) to support absorption.',
  'Checking serving weight in grams helps compare packaged snacks more accurately than per-pack labels.',
  'Whole fruits like guava and papaya provide fibre that slows natural sugar absorption.',
  'Traditional fermented South Indian foods like idli offer gentle digestibility when balanced with sambar.',
];

export function renderHomePage(root, navigate) {
  let bottleCtrl = { updateLevel: () => {}, destroy: () => {} };
  const profile = getActiveProfile();
  const state = getState();
  const todayLocal = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD in local timezone

  const hydration = state.hydration;
  const targetMl = profile?.dailyWaterTargetMl || hydration.targetMl || 2500;
  const consumedMl = hydration.consumedMl || 0;
  const remainingMl = Math.max(0, targetMl - consumedMl);
  const pct = Math.min(100, Math.round((consumedMl / targetMl) * 100));

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';
  const tip = DAILY_TIPS[new Date().getDate() % DAILY_TIPS.length];

  const rightSidebarHtml = `
    <!-- 3D Hydration Tracker Card (Ocean Blue Identity) -->
    <section aria-labelledby="hydration-heading" class="rounded-xl bg-gradient-to-br from-light-secondary-container/75 via-light-surface-container-lowest to-light-surface-container-lowest dark:from-dark-secondary-container/45 dark:via-dark-surface-container-low dark:to-dark-surface-container-low border border-light-secondary/20 dark:border-dark-secondary/25 p-5 shadow-ambient space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 id="hydration-heading" class="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface flex items-center gap-2">
            <span class="w-8 h-8 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-secondary dark:text-dark-secondary flex items-center justify-center">${icon('droplets', 'w-4 h-4')}</span>
            Hydration
          </h2>
          <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">Target: <span class="font-mono tabular-nums">${formatNumber(targetMl)} ml</span></p>
        </div>
        <span class="px-3 py-1 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary text-label-md font-mono tabular-nums shadow-sm" id="hydration-pct-badge">${pct}%</span>
      </div>

      <div id="hydration-bottle-3d" class="w-full h-48 flex items-center justify-center"></div>

      <div role="progressbar" aria-valuemin="0" aria-valuemax="${targetMl}" aria-valuenow="${consumedMl}" aria-label="Daily water intake" class="w-full h-2.5 rounded-full bg-light-secondary-container dark:bg-dark-surface-container-high overflow-hidden">
        <div id="hydration-progress-bar" class="h-full rounded-full bg-light-secondary dark:bg-dark-secondary transition-all duration-nutrient-fill" style="width: ${pct}%"></div>
      </div>

      <div class="flex items-center justify-between text-body-sm tabular-nums">
        <span>Consumed: <strong id="hydration-consumed" class="font-mono text-light-secondary dark:text-dark-secondary">${formatNumber(consumedMl)} ml</strong></span>
        <span>Remaining: <strong id="hydration-remaining" class="font-mono">${formatNumber(remainingMl)} ml</strong></span>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <button type="button" data-water="250" class="min-h-[44px] rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-label-md font-semibold hover:opacity-90">+250 ml</button>
        <button type="button" data-water="500" class="min-h-[44px] rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary text-label-md font-semibold hover:opacity-90">+500 ml</button>
        <button type="button" id="water-undo-btn" class="min-h-[44px] rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-md inline-flex items-center justify-center gap-1 hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
          ${icon('undo', 'w-3.5 h-3.5')} Undo
        </button>
      </div>

      <form id="custom-water-form" class="flex gap-2">
        <input id="custom-water-input" type="number" min="10" max="2000" step="10" placeholder="Custom ml" aria-label="Custom water amount in millilitres" class="flex-1 min-h-[44px] rounded-full border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-body-sm font-mono tabular-nums px-4" />
        <button type="submit" class="min-h-[44px] px-4 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-semibold">Add</button>
      </form>
    </section>

    <!-- Daily Targets & BMI (Stitch Ring + Multicolour Cards) -->
    <section aria-labelledby="targets-heading" class="rounded-xl glass-panel p-5 shadow-ambient space-y-4">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h2 id="targets-heading" class="font-headline text-headline-sm">Daily Targets & BMI</h2>
          <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Separate from scans</p>
        </div>
        <span class="px-3 py-1 rounded-full bg-alternatives-container text-on-alternatives-container font-mono text-label-md font-semibold tabular-nums">BMI ${formatNumber(profile?.bmi, 1)}</span>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="p-3.5 rounded-lg bg-calories-container dark:bg-orange-950/40 text-center space-y-1.5 border border-calories/15">
          <svg viewBox="0 0 64 64" class="w-12 h-12 mx-auto" aria-hidden="true">
            <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="6" class="text-calories"/>
            <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="163" stroke-dashoffset="42" transform="rotate(-90 32 32)" class="text-calories"/>
          </svg>
          <p class="text-label-sm text-on-calories-container dark:text-orange-200">Calorie Target</p>
          <p class="font-headline text-title-md font-mono tabular-nums text-calories dark:text-orange-300">${formatNumber(profile?.dailyCalorieTarget)} kcal</p>
        </div>
        <div class="p-3.5 rounded-lg bg-light-tertiary-container dark:bg-dark-tertiary-container/40 text-center space-y-1.5 border border-light-tertiary/15">
          <svg viewBox="0 0 64 64" class="w-12 h-12 mx-auto" aria-hidden="true">
            <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-opacity="0.16" stroke-width="6" class="text-light-tertiary dark:text-dark-tertiary"/>
            <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="163" stroke-dashoffset="28" transform="rotate(-90 32 32)" class="text-light-tertiary dark:text-dark-tertiary"/>
          </svg>
          <p class="text-label-sm text-light-on-tertiary-container dark:text-dark-on-tertiary-container">Carbs Target</p>
          <p class="font-headline text-title-md font-mono tabular-nums text-light-tertiary dark:text-dark-tertiary">${formatNumber(profile?.carbsTargetG)} g</p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="p-3 rounded-lg bg-light-primary-container/70 dark:bg-dark-primary-container/40">
          <p class="text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container">Protein</p>
          <p class="font-mono text-title-md font-bold tabular-nums text-light-primary dark:text-dark-primary">${formatNumber(profile?.proteinTargetG)} g</p>
        </div>
        <div class="p-3 rounded-lg bg-moderation-container/80 dark:bg-amber-950/40">
          <p class="text-label-sm text-on-moderation-container dark:text-amber-200">Fibre</p>
          <p class="font-mono text-title-md font-bold tabular-nums text-moderation dark:text-amber-300">${formatNumber(profile?.fibreTargetG)} g</p>
        </div>
      </div>

      ${
        profile?.conditions?.length || profile?.allergies?.length
          ? `<div class="pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 space-y-2">
              <p class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Health Profile Signals</p>
              <div class="flex flex-wrap gap-1.5">
                ${(profile.conditions || []).map((c) => `<span class="px-2.5 py-0.5 rounded-full bg-moderation-container text-on-moderation-container text-label-sm">${escapeHtml(c)}</span>`).join('')}
                ${(profile.allergies || []).map((a) => `<span class="px-2.5 py-0.5 rounded-full bg-concern-container text-on-concern-container text-label-sm">${escapeHtml(a)} allergy</span>`).join('')}
              </div>
            </div>`
          : ''
      }
    </section>
  `;

  const contentHtml = `
    <div class="space-y-6">
      <!-- Greeting & Quick Search -->
      <section class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            ${greeting}, ${escapeHtml(profile?.fullName?.split(' ')[0] || 'there')}
          </h1>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            ${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })} · Personalized nutrition feed
          </p>
        </div>
        <a href="#scanner" class="magnetic-btn min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg shadow-ambient hover:opacity-95 shrink-0">
          ${icon('camera', 'w-5 h-5')}
          <span>Scan Food</span>
        </a>
      </section>

      <!-- Search Bar -->
      <form id="home-search-form" class="relative">
        <label for="home-search-input" class="sr-only">Search foods, meals, or packaged products</label>
        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-light-outline dark:text-dark-outline">
          ${icon('search', 'w-5 h-5')}
        </span>
        <input id="home-search-input" type="search" placeholder="Search idli, banana, masala dosa, or packaged foods..." class="w-full min-h-[48px] pl-12 pr-28 rounded-full border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low shadow-ambient text-body-md" />
        <button type="submit" class="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] px-4 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-md font-semibold">Search</button>
      </form>

      <!-- Stitch Editorial Hero Banner -->
      <section class="rounded-xl bg-gradient-to-br from-light-primary-container/90 via-light-surface-container-lowest to-light-secondary-container/70 dark:from-dark-primary-container/45 dark:via-dark-surface-container-low dark:to-dark-secondary-container/35 border border-light-primary/20 dark:border-dark-primary/25 p-5 sm:p-6 shadow-ambient grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        <div class="sm:col-span-7 space-y-3">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container text-label-sm font-semibold">
            ${icon('sparkles', 'w-3.5 h-3.5')} AI Nutrition Intelligence
          </span>
          <h2 class="font-headline text-headline-md sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface leading-tight">
            Scan any meal. See what fits your body.
          </h2>
          <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Instant macro breakdowns, allergy checks, and Tamil Nadu & Indian food swaps tailored to ${escapeHtml(profile?.fullName?.split(' ')[0] || 'your')} profile.
          </p>
          <div class="flex flex-wrap gap-2.5 pt-1">
            <a href="#scanner" class="magnetic-btn min-h-[42px] px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-semibold inline-flex items-center gap-1.5 shadow-sm">
              ${icon('scan', 'w-4 h-4')} Scan Food Now
            </a>
            <a href="#explore" class="min-h-[42px] px-4 py-2 rounded-full glass-panel text-label-md font-semibold inline-flex items-center gap-1.5">
              ${icon('swap', 'w-4 h-4 text-alternatives')} Explore Swaps
            </a>
          </div>
        </div>
        <div class="sm:col-span-5 relative">
          <div class="rounded-xl overflow-hidden aspect-[4/3] shadow-ambient-lg">
            ${foodImageWithFallback('', 'Idli', 'w-full h-full object-cover', true)}
          </div>
          <span class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-panel text-label-sm font-mono font-semibold text-light-primary dark:text-dark-primary absolute -top-2 -right-2 shadow-sm">● Vit C · 94%</span>
          <span class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-panel text-label-sm font-mono font-semibold text-calories absolute -bottom-2 -left-2 shadow-sm">● K+ 358 mg</span>
        </div>
      </section>

      <!-- Stitch "Explore Better Choices" Bento Strip -->
      <section aria-labelledby="better-choices-heading" class="rounded-xl glass-panel p-5 shadow-ambient space-y-4">
        <div class="flex items-center justify-between">
          <h2 id="better-choices-heading" class="font-headline text-title-md flex items-center gap-2">
            ${icon('sparkles', 'w-4 h-4 text-alternatives')} Explore Better Choices
          </h2>
          <a href="#explore" class="text-label-md text-light-primary dark:text-dark-primary hover:underline">See all foods</a>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          ${[
            { name: 'Ragi Porridge (Koozh)', badge: 'Swap', cls: 'bg-alternatives text-on-alternatives', meta: '92 kcal · High Ca' },
            { name: 'Guava', badge: 'Vit C', cls: 'bg-light-secondary text-light-on-secondary', meta: '68 kcal · 5.4g Fibre' },
            { name: 'Banana', badge: 'Energy', cls: 'bg-light-primary text-light-on-primary', meta: '89 kcal · Potassium' },
            { name: 'Curd (Plain Yogurt)', badge: 'Dairy', cls: 'bg-calories text-on-calories', meta: '61 kcal · Probiotic' },
          ]
            .map(
              (c) => `
            <a href="#explore?q=${encodeURIComponent(c.name.split(' ')[0])}" class="tilt-card group rounded-lg bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 overflow-hidden border border-light-outline-variant/40 dark:border-dark-outline-variant/40 hover:shadow-ambient transition-shadow">
              <div class="aspect-[4/3] overflow-hidden">
                ${foodImageWithFallback('', c.name, 'w-full h-full object-cover group-hover:scale-105', true)}
              </div>
              <div class="p-2.5 space-y-1">
                <span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${c.cls}">${c.badge}</span>
                <p class="font-headline text-label-md truncate">${c.name.split(' (')[0]}</p>
                <p class="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">${c.meta}</p>
              </div>
            </a>`
            )
            .join('')}
        </div>
      </section>

      <!-- Daily Nutrition Tip -->
      <aside class="rounded-lg bg-gradient-to-r from-light-tertiary-container/75 to-light-secondary-container/55 dark:from-dark-tertiary-container/35 dark:to-dark-secondary-container/25 border border-light-tertiary/20 dark:border-dark-tertiary/25 p-4 flex items-start gap-3">
        <div class="w-9 h-9 rounded-md bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary flex items-center justify-center shrink-0">
          ${icon('sparkles', 'w-5 h-5')}
        </div>
        <div>
          <p class="text-label-md text-light-on-tertiary-container dark:text-dark-on-tertiary-container">Daily Nutrition Tip</p>
          <p class="text-body-md text-light-on-surface dark:text-dark-on-surface">${escapeHtml(tip)}</p>
        </div>
      </aside>

      <!-- Recently Scanned Foods (Instagram-style Private Feed) -->
      <section aria-labelledby="recent-feed-heading" class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 id="recent-feed-heading" class="font-headline text-headline-md">Recently Scanned Foods</h2>
          <a href="#history" class="text-label-lg text-light-primary dark:text-dark-primary hover:underline">View All</a>
        </div>
        <div id="home-feed-list" class="space-y-5">
          ${skeletonCard(2)}
        </div>
      </section>
    </div>
  `;

  root.innerHTML = renderAppShell({ activeRoute: 'home', contentHtml, rightSidebarHtml });
  bindShellEvents(root, () => renderHomePage(root, navigate));

  // Search redirect
  root.querySelector('#home-search-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = root.querySelector('#home-search-input').value.trim();
    navigate(q ? `explore?q=${encodeURIComponent(q)}` : 'explore');
  });

  // Mount 3D Hydration Bottle
  mountHydrationBottle(root.querySelector('#hydration-bottle-3d'), consumedMl / targetMl).then((ctrl) => {
    bottleCtrl = ctrl;
  });

  // Load real hydration & recent scans from backend
  async function loadDashboardData() {
    if (!profile) {
      root.querySelector('#home-feed-list').innerHTML = emptyState({
        iconName: 'profile',
        title: 'Complete your health profile',
        description: 'Set up your profile to unlock personalized suitability checks and hydration targets.',
        actionLabel: 'Complete Onboarding',
        actionHref: 'onboarding',
      });
      return;
    }

    try {
      const [hydroRes, histRes] = await Promise.all([
        api.getHydration(profile.id, todayLocal),
        api.getHistory(profile.id, { size: 5 }),
      ]);

      const newHydration = {
        consumedMl: hydroRes.consumedMl || 0,
        targetMl: hydroRes.targetMl || targetMl,
        entries: hydroRes.entries || [],
        lastUpdatedDate: todayLocal,
      };
      setState({ hydration: newHydration, recentScans: histRes.items || [] });
      updateHydrationUI(newHydration);
      renderFeed(histRes.items || []);
    } catch {
      renderFeed(state.recentScans || []);
    }
  }

  function updateHydrationUI(h) {
    const t = h.targetMl || targetMl;
    const c = h.consumedMl || 0;
    const rem = Math.max(0, t - c);
    const p = Math.min(100, Math.round((c / t) * 100));

    const pctEl = root.querySelector('#hydration-pct-badge');
    const barEl = root.querySelector('#hydration-progress-bar');
    const conEl = root.querySelector('#hydration-consumed');
    const remEl = root.querySelector('#hydration-remaining');
    if (pctEl) pctEl.textContent = `${p}%`;
    if (barEl) barEl.style.width = `${p}%`;
    if (conEl) conEl.textContent = `${formatNumber(c)} ml`;
    if (remEl) remEl.textContent = `${formatNumber(rem)} ml`;

    bottleCtrl.updateLevel(c / t);
  }

  function renderFeed(items) {
    const feedEl = root.querySelector('#home-feed-list');
    if (!feedEl) return;

    if (!items.length) {
      feedEl.innerHTML = emptyState({
        iconName: 'camera',
        title: 'No foods scanned yet',
        description: 'Scan your first fruit, cooked meal, or packaged product to see personalized nutritional insights here.',
        actionLabel: 'Scan Your First Food',
        actionHref: 'scanner',
      });
      return;
    }

    feedEl.innerHTML = items
      .map(
        (item) => `
      <article class="home-feed-card tilt-card group rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 overflow-hidden shadow-ambient">
        <div class="relative aspect-[16/10] overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
          ${foodImageWithFallback(item.imageUrl, item.foodName, 'w-full h-full object-cover group-hover:scale-105', false, { isPackaged: Boolean(item.packaged), category: item.category })}
          <div class="absolute top-3 left-3">${suitabilityBadge(item.suitabilityStatus)}</div>
          <div class="absolute top-3 right-3">${sourceBadge(item.dataSource)}</div>
        </div>
        <div class="p-5 space-y-3">
          <div class="flex items-start justify-between gap-3">
            <div>
              <h3 class="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">${escapeHtml(item.foodName)}</h3>
              <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${escapeHtml(item.servingDescription || `${item.servingGrams || 100} g`)} · ${new Date(item.scannedAt).toLocaleDateString()}
              </p>
            </div>
            <div class="text-right font-mono tabular-nums">
              <span class="text-title-md font-bold text-calories">${formatNumber(item.caloriesKcal)}</span>
              <span class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"> kcal</span>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 pt-1 text-center">
            <div class="p-2 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">
              <p class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Protein</p>
              <p class="font-mono text-label-lg tabular-nums">${formatNumber(item.proteinG, 1)}g</p>
            </div>
            <div class="p-2 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">
              <p class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Carbs</p>
              <p class="font-mono text-label-lg tabular-nums">${formatNumber(item.carbsG, 1)}g</p>
            </div>
            <div class="p-2 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container">
              <p class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Fat</p>
              <p class="font-mono text-label-lg tabular-nums">${formatNumber(item.fatG, 1)}g</p>
            </div>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
            <div class="flex items-center gap-2">
              <button type="button" data-fav-id="${item.id}" class="min-h-[44px] min-w-[44px] rounded-full flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container ${item.favourite ? 'text-concern' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}" aria-label="Toggle favourite">
                ${icon('heart', 'w-5 h-5')}
              </button>
            </div>
            <button type="button" data-view-scan="${item.id}" class="min-h-[44px] px-5 py-2 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-lg font-semibold inline-flex items-center gap-1.5">
              <span>View Analysis</span>
              ${icon('chevron-right', 'w-4 h-4')}
            </button>
          </div>
        </div>
      </article>`
      )
      .join('');

    animateStaggerCards('.home-feed-card', feedEl);
    initCardTilt('.tilt-card', root);
    initMagneticButtons('.magnetic-btn', root);

    feedEl.querySelectorAll('[data-view-scan]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const scanId = btn.dataset.viewScan;
        try {
          const detail = await api.getScanById(scanId, profile.id);
          setState({ currentAnalysis: detail });
          navigate('analysis');
        } catch (err) {
          showToast(err.message || 'Could not load scan.', 'error');
        }
      });
    });

    feedEl.querySelectorAll('[data-fav-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const scanId = Number(btn.dataset.favId);
        try {
          const res = await api.toggleFavourite(profile.id, { scanId });
          btn.classList.toggle('text-concern', Boolean(res.favourite));
          showToast(res.favourite ? 'Added to favourites' : 'Removed from favourites', 'info');
        } catch (err) {
          showToast(err.message || 'Could not update favourite.', 'error');
        }
      });
    });
  }

  // Hydration Actions
  async function logWater(amountMl) {
    if (!profile) return;
    try {
      const res = await api.addHydration({ profileId: profile.id, amountMl, localDate: todayLocal });
      const updated = {
        consumedMl: res.consumedMl,
        targetMl: res.targetMl,
        entries: res.entries || [],
        lastUpdatedDate: todayLocal,
      };
      setState({ hydration: updated });
      updateHydrationUI(updated);
      announce(`Added ${amountMl} millilitres of water. Total today ${res.consumedMl} millilitres.`);
      showToast(`Added ${amountMl} ml water`, 'success');
    } catch (err) {
      showToast(err.message || 'Failed to log water.', 'error');
    }
  }

  root.querySelectorAll('[data-water]').forEach((btn) => {
    btn.addEventListener('click', () => logWater(Number(btn.dataset.water)));
  });

  root.querySelector('#custom-water-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#custom-water-input');
    const val = Number(input.value);
    if (val >= 10 && val <= 2000) {
      logWater(val);
      input.value = '';
    } else {
      showToast('Enter a water amount between 10 ml and 2000 ml.', 'warning');
    }
  });

  root.querySelector('#water-undo-btn')?.addEventListener('click', async () => {
    const entries = getState().hydration.entries || [];
    if (!entries.length || !profile) {
      showToast('No recent water entry to undo.', 'info');
      return;
    }
    const last = entries[0];
    try {
      const res = await api.undoHydration(last.id, profile.id);
      const updated = {
        consumedMl: res.consumedMl,
        targetMl: res.targetMl,
        entries: res.entries || [],
        lastUpdatedDate: todayLocal,
      };
      setState({ hydration: updated });
      updateHydrationUI(updated);
      showToast('Last water entry undone.', 'info');
    } catch (err) {
      showToast(err.message || 'Could not undo entry.', 'error');
    }
  });

  loadDashboardData();

  return () => {
    bottleCtrl.destroy();
  };
}
