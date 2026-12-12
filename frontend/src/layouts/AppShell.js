import { icon } from '../utils/icons.js';
import { brandLogo } from '../components/ui.js';
import { getState, getActiveProfile, setState } from '../state/store.js';
import { cycleTheme, resolveEffectiveTheme, getThemePreference } from '../utils/theme.js';
import { escapeHtml } from '../utils/a11y.js';

export const NAV_ITEMS = [
  { route: 'home', label: 'Home', icon: 'home', accent: 'text-light-primary dark:text-dark-primary' },
  { route: 'explore', label: 'Explore', icon: 'explore', accent: 'text-alternatives' },
  { route: 'scanner', label: 'Scan', icon: 'scan', accent: 'text-light-tertiary dark:text-dark-tertiary' },
  { route: 'history', label: 'History', icon: 'history', accent: 'text-calories' },
  { route: 'profile', label: 'Profile', icon: 'profile', accent: 'text-light-secondary dark:text-dark-secondary' },
];

export function renderAppShell({ activeRoute, contentHtml, rightSidebarHtml = '' }) {
  const state = getState();
  const profile = getActiveProfile();
  const effectiveTheme = resolveEffectiveTheme(getThemePreference());
  const initials = (profile?.fullName || state.user?.fullName || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const offlineBanner = !state.isOnline
    ? `<div role="status" class="bg-moderation-container text-on-moderation-container px-4 py-2 text-body-sm flex items-center justify-center gap-2 border-b border-moderation/20">
        ${icon('wifi-off', 'w-4 h-4')}
        <span>You are offline. Cached pages are available, but AI scanning and live database search require internet connectivity.</span>
      </div>`
    : '';

  const meshClass = {
    home: 'mesh-home',
    explore: 'mesh-explore',
    scanner: 'mesh-scanner',
    analysis: 'mesh-analysis',
    alternatives: 'mesh-alternatives',
    history: 'mesh-history',
    profile: 'mesh-profile',
    settings: 'mesh-profile',
  }[activeRoute] || 'mesh-home';

  return `
    ${offlineBanner}
    <div class="min-h-screen flex flex-col md:flex-row bg-light-surface dark:bg-dark-surface ${meshClass}">
      <!-- Desktop / Tablet Left Navigation Rail -->
      <aside class="hidden md:flex md:w-20 lg:w-64 shrink-0 border-r border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low/95 backdrop-blur-md px-3 lg:px-5 py-6 flex-col justify-between sticky top-0 h-screen">
        <div class="flex flex-col gap-6">
          <a href="#home" class="flex items-center justify-center lg:justify-start gap-3 px-1 group">
            ${brandLogo('w-10 h-10')}
            <div class="hidden lg:flex flex-col">
              <span class="font-headline text-title-md font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface leading-tight">Nutri Fact</span>
              <span class="font-label text-label-sm tracking-wide text-light-primary dark:text-dark-primary">Analyser</span>
            </div>
          </a>

          <nav aria-label="Main navigation" class="flex flex-col gap-1.5">
            ${[...NAV_ITEMS, { route: 'settings', label: 'Settings', icon: 'settings', accent: '' }]
              .map((item) => {
                const isActive = activeRoute === item.route;
                return `
                <a href="#${item.route}" ${isActive ? 'aria-current="page"' : ''} class="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 min-h-[44px] rounded-DEFAULT transition-colors duration-state-change ${
                  isActive
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }">
                  ${icon(item.icon, `w-5 h-5 ${isActive ? '' : item.accent}`)}
                  <span class="hidden lg:inline font-label text-label-lg">${item.label}</span>
                </a>`;
              })
              .join('')}
          </nav>

          <a href="#scanner" class="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-3 lg:px-5 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-95 transition-opacity">
            ${icon('camera', 'w-5 h-5')}
            <span class="hidden lg:inline font-label text-label-lg">Scan Food</span>
          </a>
        </div>

        <div class="flex flex-col gap-3">
          ${
            profile
              ? `<a href="#profile" class="flex items-center justify-center lg:justify-start gap-3 p-2.5 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors">
                  <div class="w-9 h-9 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-headline text-label-md shrink-0">${escapeHtml(initials)}</div>
                  <div class="hidden lg:block min-w-0">
                    <p class="text-label-lg text-light-on-surface dark:text-dark-on-surface truncate">${escapeHtml(profile.fullName)}</p>
                    <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">${escapeHtml(profile.relation || 'Active Profile')}</p>
                  </div>
                </a>`
              : ''
          }
          <button type="button" data-action="toggle-theme" aria-pressed="${effectiveTheme === 'dark'}" title="${effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}" class="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 min-h-[44px] rounded-DEFAULT text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors" aria-label="${effectiveTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}">
            ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-5 h-5')}
            <span class="hidden lg:inline text-label-lg">${effectiveTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </aside>

      <!-- Mobile Top Bar -->
      <header class="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50">
        <div class="flex items-center gap-1">
          <button type="button" data-action="open-drawer" class="w-11 h-11 -ml-2 rounded-full flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="Open navigation" aria-expanded="false" aria-controls="app-drawer">
            ${icon('menu', 'w-5 h-5')}
          </button>
          <a href="#home" class="flex items-center gap-2.5">
            ${brandLogo('w-9 h-9')}
            <span class="font-headline text-title-md font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">Nutri Fact</span>
          </a>
        </div>
        <div class="flex items-center gap-2">
          ${
            state.profiles.length > 1
              ? `<button type="button" data-action="cycle-profile" class="min-h-[40px] px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-label-md text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
                  ${icon('users', 'w-4 h-4 text-light-primary dark:text-dark-primary')}
                  <span>${escapeHtml(profile?.fullName?.split(' ')[0] || 'Profile')}</span>
                </button>`
              : ''
          }
          <button type="button" data-action="toggle-theme" aria-pressed="${effectiveTheme === 'dark'}" title="${effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}" class="w-11 h-11 rounded-full flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="${effectiveTheme === 'dark' ? 'Light Mode' : 'Dark Mode'}">
            ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-5 h-5')}
          </button>
          <a href="#settings" class="w-11 h-11 rounded-full flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="Settings">
            ${icon('settings', 'w-5 h-5')}
          </a>
        </div>
      </header>

      <!-- History controls -->
      <div class="hidden md:flex items-center gap-1 px-4 lg:px-8 pt-4">
        <button type="button" data-action="nav-back" class="w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="Go back">
          ${icon('arrow-left', 'w-4 h-4')}
        </button>
        <button type="button" data-action="nav-forward" class="w-9 h-9 rounded-full border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container disabled:opacity-40" aria-label="Go forward" disabled>
          ${icon('arrow-right', 'w-4 h-4')}
        </button>
      </div>

      <!-- Central Main Content -->
      <main id="main-content" class="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-28 md:pb-8 page-enter">
        <div class="${rightSidebarHtml ? 'max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start' : 'max-w-5xl mx-auto'}">
          <div class="min-w-0">${contentHtml}</div>
          ${rightSidebarHtml ? `<aside class="space-y-6">${rightSidebarHtml}</aside>` : ''}
        </div>
      </main>

      <!-- Left drawer (mobile) -->
      <div id="app-drawer" class="hidden fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
        <div class="absolute inset-0 bg-light-scrim/40 dark:bg-dark-scrim/60" data-action="close-drawer"></div>
        <nav class="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-r border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col gap-1 page-enter">
          <div class="flex items-center justify-between pb-3 mb-2 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <a href="#home" class="flex items-center gap-2.5">${brandLogo('w-9 h-9')}<span class="font-headline text-title-md">Nutri Fact</span></a>
            <button type="button" data-action="close-drawer" class="w-10 h-10 rounded-full flex items-center justify-center" aria-label="Close navigation">${icon('x', 'w-4 h-4')}</button>
          </div>
          ${NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            return `<a href="#${item.route}" ${isActive ? 'aria-current="page"' : ''} class="flex items-center gap-3 min-h-[48px] px-3 rounded-lg text-body-md ${
              isActive ? 'bg-light-surface-container dark:bg-dark-surface-container font-semibold' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }">${icon(item.icon, 'w-5 h-5')}<span>${item.label}</span></a>`;
          }).join('')}
          <div class="mt-auto pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <a href="#settings" class="flex items-center gap-3 min-h-[48px] px-3 rounded-lg text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${icon('settings', 'w-5 h-5')}<span>Settings</span></a>
          </div>
        </nav>
      </div>

      <!-- Mobile Instagram-Inspired Bottom Navigation -->
      <nav aria-label="Mobile navigation" class="md:hidden fixed bottom-0 inset-x-0 z-40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 px-2 pb-[env(safe-area-inset-bottom)]">
        <div class="grid grid-cols-5 items-center h-16">
          ${NAV_ITEMS.map((item) => {
            const isActive = activeRoute === item.route;
            if (item.route === 'scanner') {
              return `
              <a href="#scanner" ${isActive ? 'aria-current="page"' : ''} class="flex flex-col items-center justify-center -mt-5" aria-label="Scan Food">
                <span class="w-14 h-14 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-ambient-lg flex items-center justify-center ring-4 ring-light-surface dark:ring-dark-surface">
                  ${icon('camera', 'w-6 h-6')}
                </span>
                <span class="text-label-sm mt-0.5 text-light-primary dark:text-dark-primary font-semibold">Scan</span>
              </a>`;
            }
            return `
            <a href="#${item.route}" ${isActive ? 'aria-current="page"' : ''} class="flex flex-col items-center justify-center min-h-[44px] gap-0.5 ${
              isActive
                ? 'text-light-primary dark:text-dark-primary font-semibold'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }">
              ${icon(item.icon, 'w-5 h-5')}
              <span class="text-label-sm">${item.label}</span>
            </a>`;
          }).join('')}
        </div>
      </nav>
    </div>
  `;
}

// Survives re-renders so the forward arrow knows whether there is anywhere to go.
let historyDepth = 0;

export function bindShellEvents(container, onThemeChange) {
  const drawer = container.querySelector('#app-drawer');
  const drawerBtn = container.querySelector('[data-action="open-drawer"]');
  const setDrawer = (open) => {
    if (!drawer) return;
    drawer.classList.toggle('hidden', !open);
    drawerBtn?.setAttribute('aria-expanded', String(open));
    if (open) drawer.querySelector('[data-action="close-drawer"]')?.focus();
  };
  drawerBtn?.addEventListener('click', () => setDrawer(true));
  container.querySelectorAll('[data-action="close-drawer"]').forEach((btn) => {
    btn.addEventListener('click', () => setDrawer(false));
  });
  drawer?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setDrawer(false)));
  drawer?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false);
  });

  const backBtn = container.querySelector('[data-action="nav-back"]');
  const fwdBtn = container.querySelector('[data-action="nav-forward"]');
  if (fwdBtn) fwdBtn.disabled = historyDepth === 0;
  backBtn?.addEventListener('click', () => {
    historyDepth += 1;
    history.back();
    if (fwdBtn) fwdBtn.disabled = false;
  });
  fwdBtn?.addEventListener('click', () => {
    if (historyDepth === 0) return;
    historyDepth -= 1;
    history.forward();
    if (historyDepth === 0) fwdBtn.disabled = true;
  });

  container.querySelectorAll('[data-action="toggle-theme"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = cycleTheme();
      setState({ theme: next });
      if (onThemeChange) onThemeChange(next);
    });
  });

  container.querySelectorAll('[data-action="cycle-profile"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { profiles, activeProfileId } = getState();
      if (profiles.length < 2) return;
      const idx = profiles.findIndex((p) => p.id === activeProfileId);
      const next = profiles[(idx + 1) % profiles.length];
      setState({ activeProfileId: next.id });
    });
  });
}
