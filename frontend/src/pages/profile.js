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
        <div class="rounded-xl bg-gradient-to-r from-light-tertiary-container/60 via-light-surface-container-lowest to-alternatives-container/60 dark:from-dark-tertiary-container/35 dark:via-dark-surface-container-low dark:to-teal-950/35 border border-light-tertiary/20 p-5 sm:p-6 shadow-ambient flex flex-wrap items-center justify-between gap-3">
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
              <div class="rounded-xl p-4 border transition-colors ${
                isSelected
                  ? 'bg-light-primary-container/60 dark:bg-dark-primary-container/40 border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant/50 dark:border-dark-outline-variant/50'
              }">
                <div class="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <p class="font-headline text-title-md">${escapeHtml(p.fullName)}</p>
                    <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${escapeHtml(p.relation || 'Member')} · ${p.age || '—'} yrs</p>
                  </div>
                  ${isSelected ? `<span class="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary text-label-sm">Active</span>` : ''}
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
            ? `<section class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-6 shadow-ambient space-y-5">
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
                          <input name="age" type="number" min="1" max="120" required value="${active.age || 28}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Height (cm)</label>
                          <input name="heightCm" type="number" step="0.1" required value="${active.heightCm || 170}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Weight (kg)</label>
                          <input name="weightKg" type="number" step="0.1" required value="${active.weightKg || 68}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
                        </div>
                        <div>
                          <label class="block text-label-sm mb-1">Daily Water Target (ml)</label>
                          <input name="dailyWaterTargetMl" type="number" step="100" required value="${active.dailyWaterTargetMl || 2500}" class="w-full min-h-[44px] rounded-DEFAULT font-mono" />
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
                    : `<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
                        <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container"><p class="text-label-sm opacity-75">BMI</p><p class="text-title-md font-bold">${formatNumber(active.bmi, 1)}</p></div>
                        <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container"><p class="text-label-sm opacity-75">BMR</p><p class="text-title-md font-bold">${formatNumber(active.bmr)} kcal</p></div>
                        <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container"><p class="text-label-sm opacity-75">Daily Calories</p><p class="text-title-md font-bold text-calories">${formatNumber(active.dailyCalorieTarget)} kcal</p></div>
                        <div class="p-3 rounded-DEFAULT bg-light-surface-container-low dark:bg-dark-surface-container"><p class="text-label-sm opacity-75">Water Target</p><p class="text-title-md font-bold text-light-secondary dark:text-dark-secondary">${formatNumber(active.dailyWaterTargetMl)} ml</p></div>
                      </div>
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div>
                          <p class="text-label-md mb-1.5">Health Conditions</p>
                          <div class="flex flex-wrap gap-1.5">
                            ${(active.conditions || []).length ? active.conditions.map((c) => `<span class="px-3 py-1 rounded-full bg-moderation-container text-on-moderation-container text-label-sm">${escapeHtml(c)}</span>`).join('') : '<span class="text-body-sm opacity-70">None listed</span>'}
                          </div>
                        </div>
                        <div>
                          <p class="text-label-md mb-1.5">Known Allergies</p>
                          <div class="flex flex-wrap gap-1.5">
                            ${(active.allergies || []).length ? active.allergies.map((a) => `<span class="px-3 py-1 rounded-full bg-concern-container text-on-concern-container text-label-sm">${escapeHtml(a)}</span>`).join('') : '<span class="text-body-sm opacity-70">None listed</span>'}
                          </div>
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
