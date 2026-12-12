import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { getState, setState } from '../state/store.js';
import { showToast } from '../components/feedback.js';

const CONDITIONS = [
  'Diabetes',
  'High blood pressure',
  'High cholesterol',
  'Kidney-related dietary restrictions',
  'Lactose intolerance',
  'Gluten-related dietary restrictions',
];

const COMMON_ALLERGIES = ['Peanuts', 'Tree nuts', 'Milk / Dairy', 'Eggs', 'Soy', 'Wheat / Gluten', 'Fish / Shellfish', 'Banana', 'Sesame'];
const DIETARY_PREFS = ['Balanced', 'Vegetarian', 'Vegan', 'Eggetarian', 'Pescatarian', 'Low-carb', 'High-protein', 'South Indian Home-style'];
const HEALTH_GOALS = ['General wellness', 'Weight management', 'Blood sugar balance', 'Heart health', 'Muscle & protein support'];

export function renderOnboardingPage(root, navigate) {
  const { user, profiles } = getState();
  let step = 1;
  const draft = {
    fullName: user?.fullName || '',
    relation: profiles.length === 0 ? 'Self' : 'Family Member',
    age: 28,
    gender: 'PREFER_NOT_TO_SAY',
    heightCm: 170,
    weightKg: 68,
    activityLevel: 'MODERATE',
    conditions: [],
    customConditions: '',
    allergies: [],
    dietaryPreferences: ['Balanced'],
    dislikes: '',
    dailyWaterTargetMl: 2500,
    healthGoal: 'General wellness',
  };

  function toggleChip(list, value) {
    const idx = list.indexOf(value);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(value);
  }

  function render() {
    root.innerHTML = `
      <div class="min-h-screen bg-light-surface dark:bg-dark-surface py-8 px-4">
        <div class="max-w-2xl mx-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-6 sm:p-8 shadow-ambient-lg space-y-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-label-md text-light-primary dark:text-dark-primary">Step ${step} of 4</p>
              <h1 class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">Health Profile Onboarding</h1>
            </div>
            <div class="flex gap-1.5" aria-hidden="true">
              ${[1, 2, 3, 4]
                .map((s) => `<span class="w-8 h-2 rounded-full ${s <= step ? 'bg-light-primary dark:bg-dark-primary' : 'bg-light-surface-container-high dark:bg-dark-surface-container-high'}"></span>`)
                .join('')}
            </div>
          </div>

          ${
            step === 1
              ? `<aside class="rounded-lg bg-tint-mint dark:bg-dark-tint-mint border border-light-outline-variant dark:border-dark-outline-variant p-4 mb-5">
                  <p class="text-label-md uppercase tracking-[0.12em] text-light-on-surface-variant dark:text-dark-on-surface-variant">What you get at the end</p>
                  <p class="font-headline text-title-md mt-1">Every scan answers three things</p>
                  <ul class="mt-2 space-y-1 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <li>What is in it — calories, macros, fibre, sodium.</li>
                    <li>Whether it suits this profile — checked against the conditions and allergies you pick in step 3.</li>
                    <li>What to eat instead, at the same portion.</li>
                  </ul>
                </aside>`
              : ''
          }

          <form id="onboarding-form" class="space-y-5">
            ${
              step === 1
                ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div class="sm:col-span-2">
                      <label for="ob-name" class="block text-label-md mb-1">Profile Name</label>
                      <input id="ob-name" type="text" required value="${draft.fullName}" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container" />
                    </div>
                    <div>
                      <label for="ob-age" class="block text-label-md mb-1">Age (years)</label>
                      <input id="ob-age" type="number" min="1" max="120" required value="${draft.age}" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container tabular-nums" />
                    </div>
                    <div>
                      <label for="ob-gender" class="block text-label-md mb-1">Gender</label>
                      <select id="ob-gender" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                        <option value="MALE" ${draft.gender === 'MALE' ? 'selected' : ''}>Male</option>
                        <option value="FEMALE" ${draft.gender === 'FEMALE' ? 'selected' : ''}>Female</option>
                        <option value="OTHER" ${draft.gender === 'OTHER' ? 'selected' : ''}>Other</option>
                        <option value="PREFER_NOT_TO_SAY" ${draft.gender === 'PREFER_NOT_TO_SAY' ? 'selected' : ''}>Prefer not to say</option>
                      </select>
                    </div>
                  </div>`
                : step === 2
                ? `<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label for="ob-height" class="block text-label-md mb-1">Height (cm)</label>
                      <input id="ob-height" type="number" min="50" max="260" step="0.1" required value="${draft.heightCm}" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container tabular-nums" />
                    </div>
                    <div>
                      <label for="ob-weight" class="block text-label-md mb-1">Weight (kg)</label>
                      <input id="ob-weight" type="number" min="5" max="350" step="0.1" required value="${draft.weightKg}" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container tabular-nums" />
                    </div>
                    <div class="sm:col-span-2">
                      <label for="ob-activity" class="block text-label-md mb-1">Physical Activity Level</label>
                      <select id="ob-activity" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                        <option value="SEDENTARY" ${draft.activityLevel === 'SEDENTARY' ? 'selected' : ''}>Sedentary (little or no exercise)</option>
                        <option value="LIGHT" ${draft.activityLevel === 'LIGHT' ? 'selected' : ''}>Lightly active (1–3 days/week)</option>
                        <option value="MODERATE" ${draft.activityLevel === 'MODERATE' ? 'selected' : ''}>Moderately active (3–5 days/week)</option>
                        <option value="ACTIVE" ${draft.activityLevel === 'ACTIVE' ? 'selected' : ''}>Very active (6–7 days/week)</option>
                      </select>
                    </div>
                  </div>`
                : step === 3
                ? `<div class="space-y-4">
                    <div>
                      <p class="text-label-md mb-2">Health Conditions (for informational suitability only)</p>
                      <div class="flex flex-wrap gap-2">
                        ${CONDITIONS.map((c) => {
                          const active = draft.conditions.includes(c);
                          return `<button type="button" data-chip="condition" data-val="${c}" class="min-h-[40px] px-3.5 py-1.5 rounded-full text-label-md border ${
                            active
                              ? 'bg-moderation-container text-on-moderation-container border-moderation'
                              : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low'
                          }">${c}</button>`;
                        }).join('')}
                      </div>
                    </div>
                    <div>
                      <label for="ob-custom-cond" class="block text-label-md mb-1">Other / Custom Conditions (optional)</label>
                      <input id="ob-custom-cond" type="text" value="${draft.customConditions}" placeholder="Comma-separated clinician-noted restrictions" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container" />
                    </div>
                    <div>
                      <p class="text-label-md mb-2">Known Food Allergies</p>
                      <div class="flex flex-wrap gap-2">
                        ${COMMON_ALLERGIES.map((a) => {
                          const active = draft.allergies.includes(a);
                          return `<button type="button" data-chip="allergy" data-val="${a}" class="min-h-[40px] px-3.5 py-1.5 rounded-full text-label-md border ${
                            active
                              ? 'bg-concern-container text-on-concern-container border-concern'
                              : 'border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low'
                          }">${a}</button>`;
                        }).join('')}
                      </div>
                    </div>
                  </div>`
                : `<div class="space-y-4">
                    <div>
                      <p class="text-label-md mb-2">Dietary Preferences</p>
                      <div class="flex flex-wrap gap-2">
                        ${DIETARY_PREFS.map((p) => {
                          const active = draft.dietaryPreferences.includes(p);
                          return `<button type="button" data-chip="pref" data-val="${p}" class="min-h-[40px] px-3.5 py-1.5 rounded-full text-label-md border ${
                            active
                              ? 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary'
                              : 'border-light-outline-variant dark:border-dark-outline-variant'
                          }">${p}</button>`;
                        }).join('')}
                      </div>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label for="ob-water" class="block text-label-md mb-1">Daily Water Target (ml)</label>
                        <input id="ob-water" type="number" min="500" max="6000" step="100" value="${draft.dailyWaterTargetMl}" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container tabular-nums" />
                      </div>
                      <div>
                        <label for="ob-goal" class="block text-label-md mb-1">Primary Health Goal</label>
                        <select id="ob-goal" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container">
                          ${HEALTH_GOALS.map((g) => `<option value="${g}" ${draft.healthGoal === g ? 'selected' : ''}>${g}</option>`).join('')}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label for="ob-dislikes" class="block text-label-md mb-1">Food Dislikes (optional)</label>
                      <input id="ob-dislikes" type="text" value="${draft.dislikes}" placeholder="e.g. Bitter gourd, mushrooms" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container" />
                    </div>
                  </div>`
            }

            <div class="flex items-center justify-between pt-4 border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50">
              <button type="button" id="ob-back" class="min-h-[44px] px-5 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-lg ${step === 1 ? 'invisible' : ''}">
                Back
              </button>
              <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold inline-flex items-center gap-2">
                <span>${step < 4 ? 'Continue' : 'Save & Continue'}</span>
                ${icon('arrow-right', 'w-4 h-4')}
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-chip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.chip;
        const val = btn.dataset.val;
        if (type === 'condition') toggleChip(draft.conditions, val);
        if (type === 'allergy') toggleChip(draft.allergies, val);
        if (type === 'pref') toggleChip(draft.dietaryPreferences, val);
        render();
      });
    });

    root.querySelector('#ob-back')?.addEventListener('click', () => {
      if (step > 1) {
        step--;
        render();
      }
    });

    root.querySelector('#onboarding-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (step === 1) {
        draft.fullName = root.querySelector('#ob-name').value.trim();
        draft.age = Number(root.querySelector('#ob-age').value);
        draft.gender = root.querySelector('#ob-gender').value;
        step = 2;
        render();
        return;
      }
      if (step === 2) {
        draft.heightCm = Number(root.querySelector('#ob-height').value);
        draft.weightKg = Number(root.querySelector('#ob-weight').value);
        draft.activityLevel = root.querySelector('#ob-activity').value;
        step = 3;
        render();
        return;
      }
      if (step === 3) {
        draft.customConditions = root.querySelector('#ob-custom-cond').value.trim();
        step = 4;
        render();
        return;
      }

      draft.dailyWaterTargetMl = Number(root.querySelector('#ob-water').value) || 2500;
      draft.healthGoal = root.querySelector('#ob-goal').value;
      draft.dislikes = root.querySelector('#ob-dislikes').value.trim();

      const payload = {
        ...draft,
        customConditions: draft.customConditions ? draft.customConditions.split(',').map((s) => s.trim()).filter(Boolean) : [],
        dislikes: draft.dislikes ? draft.dislikes.split(',').map((s) => s.trim()).filter(Boolean) : [],
        onboardingCompleted: true,
      };

      try {
        const currentProfiles = getState().profiles;
        let saved;
        if (currentProfiles.length > 0 && !currentProfiles[0].onboardingCompleted) {
          saved = await api.updateProfile(currentProfiles[0].id, payload);
        } else {
          saved = await api.createProfile(payload);
        }
        const refreshed = await api.getProfiles();
        setState({ profiles: refreshed, activeProfileId: saved.id });
        showToast('Health profile saved!', 'success');
        navigate('home');
      } catch (err) {
        showToast(err.message || 'Could not save health profile.', 'error');
      }
    });
  }

  render();
  return () => {};
}
