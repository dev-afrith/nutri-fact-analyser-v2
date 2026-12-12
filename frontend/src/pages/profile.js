import { renderAppShell, bindShellEvents } from '../layouts/AppShell.js';
import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getActiveProfile, getState, setState } from '../state/store.js';
import { showToast, showConfirmDialog } from '../components/feedback.js';
import { escapeHtml, formatNumber } from '../utils/a11y.js';

export function renderProfilePage(root, navigate) {
  const { profiles } = getState();
  const active = getActiveProfile();
  let editing = false;

  function render() {
    const contentHtml = `
      <div class="space-y-6">
        <div class="flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant dark:border-dark-outline-variant pb-5">
          <div>
            <h1 class="font-headline text-headline-lg">Health & Family Profiles</h1>
            <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Each family member has isolated conditions, allergies, hydration logs, and scan history.
            </p>
          </div>
          <a href="#onboarding" class="min-h-[44px] px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold inline-flex items-center gap-2 shadow-sm">
            ${icon('plus', 'w-4 h-4')} Add Family Member
          </a>
        </div>

        <!-- Family Profile Switcher -->
        <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${profiles
            .map((p) => {
              const isSelected = active && p.id === active.id;
              return `
              <div class="rounded-lg p-4 border transition-colors ${
                isSelected
                  ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-on-surface dark:border-dark-on-surface'
                  : 'bg-transparent border-light-outline-variant dark:border-dark-outline-variant'
              }">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <p class="font-headline text-title-md">${escapeHtml(p.fullName)}</p>
                    <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(p.relation || 'Member')} · ${p.age || '—'} yrs</p>
                  </div>
                  ${isSelected ? `<span class="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant"><span class="w-1.5 h-1.5 rounded-full bg-light-primary dark:bg-dark-primary"></span>Active</span>` : ''}
                </div>
                <div class="flex items-center gap-2 pt-2">
                  ${
                    !isSelected
                      ? `<button type="button" data-select-profile="${p.id}" class="min-h-[40px] px-4 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-md font-semibold">Switch</button>`
                      : ''
                  }
                  ${
                    profiles.length > 1
                      ? `<button type="button" data-delete-profile="${p.id}" class="min-h-[40px] px-3 rounded-full text-concern hover:bg-concern-container text-label-md">Remove</button>`
                      : ''
                  }
                </div>
              </div>`;
            })
            .join('')}
        </section>

        ${
          active
            ? `<section class="rounded-lg glass-panel p-6 space-y-5">
                <div class="flex items-center justify-between">
                  <h2 class="font-headline text-headline-sm">${escapeHtml(active.fullName)}'s Health Summary</h2>
                  <button type="button" id="toggle-edit-profile" class="min-h-[40px] px-4 rounded-full border border-light-outline-variant text-label-md inline-flex items-center gap-1.5">
                    ${icon('edit', 'w-4 h-4')} ${editing ? 'Cancel' : 'Edit Metrics'}
                  </button>
                </div>

                ${
                  editing
                    ? `<form id="edit-profile-form" class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label class="block text-label-sm mb-1">Full Name</label>
                          <input name="fullName" type="text" required value="${escapeHtml(active.fullName)}" class="w-full min-h-[44px] rounded-DEFAULT" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Age</label>
                          <input name="age" type="number" min="1" max="120" required value="${escapeHtml(active.age || 28)}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Height (cm)</label>
                          <input name="heightCm" type="number" step="0.1" required value="${escapeHtml(active.heightCm || 170)}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Weight (kg)</label>
                          <input name="weightKg" type="number" step="0.1" required value="${escapeHtml(active.weightKg || 68)}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Daily Water Target (ml)</label>
                          <input name="dailyWaterTargetMl" type="number" step="100" required value="${escapeHtml(active.dailyWaterTargetMl || 2500)}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Allergies (comma-separated)</label>
                          <input name="allergies" type="text" value="${escapeHtml((active.allergies || []).join(', '))}" class="w-full min-h-[44px] rounded-DEFAULT" />
                        </div>
                        <div class="sm:col-span-2">
                          <label class="block text-label-sm mb-1">Conditions (comma-separated)</label>
                          <input name="conditions" type="text" value="${escapeHtml((active.conditions || []).join(', '))}" class="w-full min-h-[44px] rounded-DEFAULT" />
                        </div>
                        <div class="sm:col-span-2 flex justify-end">
                          <button type="submit" class="min-h-[44px] px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold">Save Changes</button>
                        </div>
                      </form>`
                    : `<dl class="grid grid-cols-2 sm:grid-cols-4 gap-y-4 border-t border-light-outline-variant dark:border-dark-outline-variant pt-4">
                        ${[
                          ['BMI', formatNumber(active.bmi, 1)],
                          ['BMR', `${formatNumber(active.bmr)} kcal`],
                          ['Daily calories', `${formatNumber(active.dailyCalorieTarget)} kcal`],
                          ['Water target', `${formatNumber(active.dailyWaterTargetMl)} ml`],
                        ]
                          .map(
                            ([label, value]) => `<div>
                              <dt class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${label}</dt>
                              <dd class="font-mono text-title-md tabular-nums mt-0.5">${value}</dd>
                            </div>`
                          )
                          .join('')}
                      </dl>
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div>
                          <p class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Health conditions</p>
                          <p class="text-body-md mt-1">${(active.conditions || []).length ? active.conditions.map((c) => escapeHtml(c)).join(' · ') : 'None listed'}</p>
                        </div>
                        <div>
                          <p class="text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Known allergies</p>
                          <p class="text-body-md mt-1">${(active.allergies || []).length ? active.allergies.map((a) => escapeHtml(a)).join(' · ') : 'None listed'}</p>
                        </div>
                      </div>`
                }
              </section>`
            : ''
        }
      </div>
    `;

    root.innerHTML = renderAppShell({ activeRoute: 'profile', contentHtml });
    bindShellEvents(root, () => render());

    root.querySelectorAll('[data-select-profile]').forEach((b) => {
      b.addEventListener('click', () => {
        setState({ activeProfileId: Number(b.dataset.selectProfile) });
        showToast('Switched active family profile.', 'info');
        renderProfilePage(root, navigate);
      });
    });

    root.querySelectorAll('[data-delete-profile]').forEach((b) => {
      b.addEventListener('click', async () => {
        const ok = await showConfirmDialog({
          title: 'Remove family profile?',
          message: 'All scan history and hydration records for this family member will be deleted.',
          confirmText: 'Remove',
          danger: true,
        });
        if (!ok) return;
        try {
          await api.deleteProfile(b.dataset.deleteProfile);
          const refreshed = await api.getProfiles();
          setState({ profiles: refreshed, activeProfileId: refreshed[0]?.id || null });
          showToast('Profile removed.', 'info');
          renderProfilePage(root, navigate);
        } catch (err) {
          showToast(err.message, 'error');
        }
      });
    });

    root.querySelector('#toggle-edit-profile')?.addEventListener('click', () => {
      editing = !editing;
      render();
    });

    root.querySelector('#edit-profile-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api.updateProfile(active.id, {
          fullName: fd.get('fullName'),
          age: Number(fd.get('age')),
          heightCm: Number(fd.get('heightCm')),
          weightKg: Number(fd.get('weightKg')),
          dailyWaterTargetMl: Number(fd.get('dailyWaterTargetMl')),
          allergies: String(fd.get('allergies') || '').split(',').map((s) => s.trim()).filter(Boolean),
          conditions: String(fd.get('conditions') || '').split(',').map((s) => s.trim()).filter(Boolean),
          onboardingCompleted: true,
        });
        const refreshed = await api.getProfiles();
        setState({ profiles: refreshed });
        editing = false;
        showToast('Profile updated!', 'success');
        renderProfilePage(root, navigate);
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  }

  render();
  return () => {};
}
