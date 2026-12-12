import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { getActiveProfile, getState, setState } from '../state/store.js';
import { api } from '../services/api.js';
import { animateStaggerCards, initCardTilt, initMagneticButtons } from '../animations/motion.js';
import { suitabilityBadge, sourceBadge, foodImageWithFallback, emptyState, skeletonCard } from '../components/ui.js';
import { showToast } from '../components/feedback.js';
import { buildBriefing } from '../utils/coach.js';
import { formatVolume, toMillilitres, inputPlaceholder, inputMax, inputStep, volumeUnit, getUnitSystem } from '../utils/units.js';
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
    <!-- Daily Targets & BMI (Stitch Ring + Multicolour Cards) -->
    <section aria-labelledby="targets-heading" class="rounded-xl glass-panel p-5 shadow-ambient space-y-4">
      <div class="flex items-center justify-between gap-2">
        <div>
          <h2 id="targets-heading" class="font-headline text-headline-sm">Daily Targets & BMI</h2>
          <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Separate from scans</p>
        </div>
        <span class="px-3 py-1 rounded-full bg-alternatives-container text-on-alternatives-container font-mono text-label-md font-semibold tabular-nums">BMI ${formatNumber(profile?.bmi, 1)}</span>
      </div>

      <dl class="divide-y divide-light-outline-variant dark:divide-dark-outline-variant border-t border-light-outline-variant dark:border-dark-outline-variant">
        ${[
          ['Calories', profile?.dailyCalorieTarget ? `${formatNumber(profile.dailyCalorieTarget)} kcal` : null],
          ['Protein', profile?.proteinTargetG ? `${formatNumber(profile.proteinTargetG)} g` : null],
          ['Carbohydrate', profile?.carbsTargetG ? `${formatNumber(profile.carbsTargetG)} g` : null],
          ['Fibre', profile?.fibreTargetG ? `${formatNumber(profile.fibreTargetG)} g` : null],
        ]
          .filter(([, value]) => value)
          .map(
            ([label, value]) => `
          <div class="flex items-baseline justify-between py-2.5">
            <dt class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${label}</dt>
            <dd class="font-mono text-title-md tabular-nums">${value}</dd>
          </div>`
          )
          .join('')}
      </dl>

      ${
        profile?.conditions?.length || profile?.allergies?.length
          ? `<p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Checking against ${[...(profile.conditions || []).map((c) => escapeHtml(c)), ...(profile.allergies || []).map((a) => `${escapeHtml(a)} allergy`)].join(' · ')}
            </p>`
          : ''
      }
    </section>

    <!-- Daily Nutrition Tip -->
      <aside class="rounded-lg bg-tint-apricot dark:bg-dark-tint-apricot border border-light-outline-variant dark:border-dark-outline-variant p-4 flex items-start gap-3">
        <div class="w-9 h-9 rounded-md bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant flex items-center justify-center shrink-0">
          ${icon('leaf', 'w-4 h-4')}
        </div>
        <div>
          <p class="text-label-md text-light-on-tertiary-container dark:text-dark-on-tertiary-container">Daily Nutrition Tip</p>
          <p class="text-body-md text-light-on-surface dark:text-dark-on-surface">${escapeHtml(tip)}</p>
        </div>
      </aside>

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
        <a href="#explore" class="hidden sm:inline-flex min-h-[44px] items-center justify-center gap-2 px-4 py-2 rounded-full glass-panel text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container shrink-0">
          ${icon('explore', 'w-4 h-4 text-alternatives')}
          <span>Browse foods</span>
        </a>
      </section>

      <!-- Nutri Coach briefing -->
      <section id="coach-card" aria-live="polite" class="rounded-xl bg-tint-lilac dark:bg-dark-tint-lilac border border-light-outline-variant dark:border-dark-outline-variant p-5 space-y-3"></section>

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
      <section class="rounded-xl bg-tint-mint dark:bg-dark-tint-mint border border-light-outline-variant dark:border-dark-outline-variant p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
        <div class="sm:col-span-7 space-y-3">
          <h2 class="font-headline text-headline-md sm:text-headline-lg text-light-on-surface dark:text-dark-on-surface leading-tight">
            Scan any meal. See what fits your body.
          </h2>
          <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Instant macro breakdowns, allergy checks, and Tamil Nadu & Indian food swaps tailored to ${escapeHtml(profile?.fullName?.split(' ')[0] || 'your')} profile.
          </p>
          <div class="flex flex-wrap gap-2.5 pt-1">
            <a href="#scanner" class="magnetic-btn min-h-[42px] px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-semibold inline-flex items-center gap-1.5 shadow-sm">
              ${icon('scan', 'w-4 h-4')} Scan a meal
            </a>
            <a href="#explore" class="min-h-[42px] px-2 py-2 rounded-full text-label-md font-medium inline-flex items-center gap-1.5 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface">
              Browse the catalogue ${icon('chevron-right', 'w-3.5 h-3.5')}
            </a>
          </div>
        </div>
        <div class="sm:col-span-5 relative">
          <div class="rounded-2xl overflow-hidden aspect-[2/1] sm:aspect-[16/10] shadow-ambient-lg ring-1 ring-black/5 dark:ring-white/10">
            ${foodImageWithFallback('', 'Idli', 'w-full h-full object-cover', true)}
          </div>
        </div>
      </section>

    <!-- Hydration -->
    <section aria-labelledby="hydration-heading" class="rounded-xl bg-tint-sky dark:bg-dark-tint-sky border border-light-outline-variant dark:border-dark-outline-variant p-5">
      <div class="grid grid-cols-1 sm:grid-cols-[150px_minmax(0,1fr)] gap-5 items-center">
        <div id="hydration-bottle-3d" class="w-full h-36 sm:h-40 flex items-center justify-center" aria-hidden="true"></div>

        <div class="space-y-3">
          <div class="flex items-baseline justify-between gap-3">
            <div>
              <h2 id="hydration-heading" class="font-headline text-headline-sm">Hydration</h2>
              <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Target <span class="font-mono tabular-nums">${formatVolume(targetMl)}</span>
              </p>
            </div>
            <span class="font-mono text-title-md tabular-nums text-light-secondary dark:text-dark-secondary" id="hydration-pct-badge">${pct}%</span>
          </div>

          <div role="progressbar" aria-valuemin="0" aria-valuemax="${targetMl}" aria-valuenow="${consumedMl}" aria-label="Daily water intake" class="w-full h-3 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
            <div id="hydration-progress-bar" class="h-full rounded-full bg-light-secondary dark:bg-dark-secondary transition-all duration-nutrient-fill" style="width: ${pct}%"></div>
          </div>

          <div class="flex items-center justify-between text-body-sm tabular-nums">
            <span><strong id="hydration-consumed" class="font-mono">${formatVolume(consumedMl)}</strong> logged</span>
            <span class="text-light-on-surface-variant dark:text-dark-on-surface-variant"><strong id="hydration-remaining" class="font-mono">${formatVolume(remainingMl)}</strong> to go</span>
          </div>

          <form id="custom-water-form" class="flex gap-2">
            <input id="custom-water-input" type="number" min="1" max="${inputMax()}" step="${inputStep()}" placeholder="${inputPlaceholder()}" aria-label="Water amount in ${volumeUnit()}" class="flex-1 min-h-[44px] rounded-full border-light-outline-variant dark:border-dark-outline-variant bg-white dark:bg-dark-surface-container text-body-sm font-mono tabular-nums px-4" />
            <button type="submit" class="min-h-[44px] px-5 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary text-label-md font-semibold">Add water</button>
            <button type="button" id="water-undo-btn" aria-label="Undo last water entry" class="min-h-[44px] w-11 rounded-full border border-light-outline-variant dark:border-dark-outline-variant inline-flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-white dark:hover:bg-dark-surface-container">
              ${icon('undo', 'w-4 h-4')}
            </button>
          </form>
        </div>
      </div>
    </section>

      <!-- Recently Scanned Foods (Instagram-style Private Feed) -->
      <section aria-labelledby="recent-feed-heading" class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 id="recent-feed-heading" class="font-headline text-headline-md">Recently Scanned Foods</h2>
          <a href="#history" class="text-label-lg text-light-primary dark:text-dark-primary hover:underline">View All</a>
        </div>
        <div id="home-feed-list" class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
      renderCoach();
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
    if (conEl) conEl.textContent = formatVolume(c);
    if (remEl) remEl.textContent = formatVolume(rem);

    bottleCtrl.updateLevel(c / Math.max(1, t));

  }

  import('../three/hydrationBottle.js')
    .then(({ mountHydrationBottle }) => mountHydrationBottle(root.querySelector('#hydration-bottle-3d'), consumedMl / Math.max(1, targetMl)))
    .then((ctrl) => {
      bottleCtrl = ctrl;
    })
    .catch(() => {});

  function renderCoach() {
    const el = root.querySelector('#coach-card');
    if (!el) return;
    const briefing = buildBriefing({
      profile,
      scans: getState().recentScans || [],
      hydration: getState().hydration || {},
      now: new Date(),
    });
    el.innerHTML = `
      <p class="text-label-md uppercase tracking-[0.14em] text-light-on-surface-variant dark:text-dark-on-surface-variant">Nutri Coach</p>
      <h2 class="font-headline text-headline-sm">${escapeHtml(briefing.headline)}</h2>
      <ul class="space-y-1.5">
        ${briefing.lines.map((line) => `<li class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(line)}</li>`).join('')}
      </ul>
      ${briefing.action ? `<a href="#${briefing.action.href}" class="inline-flex items-center gap-1 text-label-lg font-medium text-light-primary dark:text-dark-primary hover:underline">${escapeHtml(briefing.action.label)} ${icon('chevron-right', 'w-4 h-4')}</a>` : ''}
    `;
  }

  renderCoach();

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
      <article class="home-feed-card tilt-card cv-auto group rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 overflow-hidden shadow-ambient flex flex-col">
        <div class="relative aspect-[3/2] overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
          ${foodImageWithFallback(item.imageUrl, item.foodName, 'w-full h-full object-cover group-hover:scale-105', false, { isPackaged: Boolean(item.packaged), category: item.category })}
          <div class="absolute top-2.5 left-2.5">${suitabilityBadge(item.suitabilityStatus)}</div>
          <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3.5 pt-12 pb-2.5 flex items-end justify-between gap-3 text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.55)]">
            <div class="min-w-0">
              <h3 class="font-headline text-title-md leading-tight truncate">${escapeHtml(item.foodName)}</h3>
              <p class="text-label-sm text-white/85 truncate">
                ${escapeHtml(item.servingDescription || `${item.servingGrams || 100} g`)} · ${new Date(item.scannedAt).toLocaleDateString()}
              </p>
            </div>
            <p class="font-mono tabular-nums shrink-0 text-right leading-none">
              <span class="text-title-md font-bold">${formatNumber(item.caloriesKcal)}</span>
              <span class="text-label-sm text-white/85"> kcal</span>
            </p>
          </div>
        </div>

        <div class="p-3 flex items-center justify-between gap-2">
          <div class="flex items-center gap-3 font-mono text-label-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <span>P ${formatNumber(item.proteinG, 1)}g</span>
            <span class="text-light-outline-variant dark:text-dark-outline-variant">·</span>
            <span>C ${formatNumber(item.carbsG, 1)}g</span>
            <span class="text-light-outline-variant dark:text-dark-outline-variant">·</span>
            <span>F ${formatNumber(item.fatG, 1)}g</span>
          </div>
          <button type="button" data-view-scan="${item.id}" class="min-h-[36px] px-1 rounded-full text-label-md font-semibold text-light-primary dark:text-dark-primary inline-flex items-center gap-0.5 hover:underline shrink-0" aria-label="View analysis for ${escapeHtml(item.foodName)}">
            <span>Analysis</span>
            ${icon('chevron-right', 'w-4 h-4')}
          </button>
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
      showToast(`Added ${formatVolume(amountMl)} of water`, 'success');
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
    const typed = Number(input.value);
    const amountMl = toMillilitres(typed);
    if (amountMl >= 10 && amountMl <= 2000) {
      logWater(amountMl);
      input.value = '';
    } else {
      showToast(`Enter a water amount between ${getUnitSystem() === 'imperial' ? '1 and 68 fl oz' : '10 and 2000 ml'}.`, 'warning');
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
