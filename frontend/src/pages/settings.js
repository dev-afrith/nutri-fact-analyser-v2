import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { clearSession, getState, setState } from '../state/store.js';
import { applyTheme, getThemePreference } from '../utils/theme.js';
import { showToast } from '../components/feedback.js';
import { escapeHtml } from '../utils/a11y.js';

export function renderSettingsPage(root, navigate) {
  const { user } = getState();
  let currentTheme = getThemePreference();

  function render() {
    const contentHtml = `
      <div class="space-y-6">
        <div>
          <h1 class="font-headline text-headline-lg">Settings</h1>
          <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">Manage your appearance, hydration reminders, and account preferences.</p>
        </div>

        <!-- Theme Appearance -->
        <section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient space-y-4">
          <h2 class="font-headline text-headline-sm">Appearance</h2>
          <div class="grid grid-cols-3 gap-3">
            ${[
              { id: 'light', label: 'Light', iconName: 'sun' },
              { id: 'dark', label: 'Dark', iconName: 'moon' },
              { id: 'system', label: 'System', iconName: 'monitor' },
            ]
              .map(
                (t) => `
              <button type="button" data-theme-pref="${t.id}" class="min-h-[48px] px-4 py-3 rounded-lg border flex items-center justify-center gap-2 text-label-lg ${
                  currentTheme === t.id
                    ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary dark:border-dark-primary font-semibold'
                    : 'border-light-outline-variant dark:border-dark-outline-variant'
                }">
                ${icon(t.iconName, 'w-4 h-4')}
                <span>${t.label}</span>
              </button>`
              )
              .join('')}
          </div>
        </section>

        <!-- Hydration Notifications -->
        <section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient space-y-3">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="font-headline text-headline-sm">Hydration Reminders</h2>
              <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Browser notifications work while the app is open. When closed, in-app reminders resume on your next visit.
              </p>
            </div>
            <button type="button" id="enable-notif-btn" class="min-h-[44px] px-4 py-2 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container text-label-md font-semibold inline-flex items-center gap-2 shrink-0">
              ${icon('bell', 'w-4 h-4')} Enable Browser Alerts
            </button>
          </div>
        </section>

        <!-- Account Info -->
        <section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 shadow-ambient space-y-4">
          <h2 class="font-headline text-headline-sm">Account</h2>
          <form id="account-form" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="acc-name" class="block text-label-sm mb-1">Full Name</label>
              <input id="acc-name" name="fullName" type="text" value="${escapeHtml(user?.fullName || '')}" class="w-full min-h-[44px] rounded-DEFAULT" />
            </div>
            <div>
              <label for="acc-email" class="block text-label-sm mb-1">Email</label>
              <input id="acc-email" type="email" disabled value="${escapeHtml(user?.email || '')}" class="w-full min-h-[44px] rounded-DEFAULT opacity-70" />
            </div>
            <div class="sm:col-span-2 flex items-center justify-between pt-2">
              <button type="button" id="logout-btn" class="min-h-[44px] px-5 py-2 rounded-full bg-concern-container text-on-concern-container text-label-lg font-semibold inline-flex items-center gap-2">
                ${icon('logout', 'w-4 h-4')} Logout
              </button>
              <button type="submit" class="min-h-[44px] px-6 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold">
                Save Account
              </button>
            </div>
          </form>
        </section>
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'settings', contentHtml });
    bindShellEvents(root, () => render());

    root.querySelectorAll('[data-theme-pref]').forEach((b) => {
      b.addEventListener('click', () => {
        currentTheme = b.dataset.themePref;
        applyTheme(currentTheme);
        setState({ theme: currentTheme });
        api.updateSettings({ theme: currentTheme }).catch(() => {});
        render();
      });
    });

    root.querySelector('#enable-notif-btn')?.addEventListener('click', async () => {
      if (!('Notification' in window)) {
        showToast('Browser notifications are not supported on this device. In-app reminders remain active.', 'info');
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        showToast('Hydration browser notifications enabled!', 'success');
      } else {
        showToast('Permission not granted. In-app hydration reminders will be used instead.', 'info');
      }
    });

    root.querySelector('#account-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = root.querySelector('#acc-name').value.trim();
      try {
        const updated = await api.updateAccount({ fullName });
        setState({ user: updated });
        showToast('Account updated.', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    root.querySelector('#logout-btn')?.addEventListener('click', async () => {
      try {
        await api.logout();
      } catch {
        // ignore
      }
      clearSession();
      showToast('Signed out.', 'info');
      navigate('login');
    });
  }

  render();
  return () => {};
}
