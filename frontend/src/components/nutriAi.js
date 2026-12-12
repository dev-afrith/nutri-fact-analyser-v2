import { icon } from '../utils/icons.js';
import { getActiveProfile, getState } from '../state/store.js';
import { api } from '../services/api.js';
import { evaluateFood, flagLabel } from '../utils/profileRules.js';
import { buildBriefing } from '../utils/coach.js';
import { escapeHtml, formatNumber } from '../utils/a11y.js';

/**
 * Nutri AI — a floating assistant that answers from the user's own data.
 *
 * It is a router, not a model: each answer is computed from the water log, the
 * recent scans, or a live food lookup run through profileRules. If it cannot
 * answer from data it says so instead of inventing a reply.
 */

const SUGGESTIONS = ['Water today?', 'What did I scan?', 'Is curd okay for me?', "What's left today?"];

function todayScans() {
  const now = new Date();
  return (getState().recentScans || []).filter((s) => {
    if (!s.scannedAt) return false;
    const d = new Date(s.scannedAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  });
}

function waterAnswer() {
  const { hydration } = getState();
  const profile = getActiveProfile();
  const consumed = hydration?.consumedMl || 0;
  const target = hydration?.targetMl || profile?.dailyWaterTargetMl || 2500;
  const left = Math.max(0, target - consumed);
  return consumed >= target
    ? `You are at ${formatNumber(consumed)} ml — the ${formatNumber(target)} ml target is met.`
    : `${formatNumber(consumed)} ml logged of ${formatNumber(target)} ml. ${formatNumber(left)} ml to go.`;
}

function scansAnswer() {
  const scans = todayScans();
  if (!scans.length) return 'Nothing scanned today yet. Take one photo and I can tell you what it means for your profile.';
  const lines = scans.map((s) => {
    const verdict = { SUITABLE: 'suitable', MODERATION: 'in moderation', AVOID: 'avoid', INSUFFICIENT: 'unknown' }[s.suitabilityStatus] || 'unrated';
    const kcal = typeof s.caloriesKcal === 'number' ? `, ${formatNumber(s.caloriesKcal)} kcal` : '';
    return `${s.foodName}${kcal} — ${verdict}`;
  });
  return `${scans.length} today: ${lines.join('; ')}.`;
}

function remainingAnswer() {
  const profile = getActiveProfile();
  const scans = todayScans();
  const kcal = scans.reduce((sum, s) => (typeof s.caloriesKcal === 'number' ? sum + s.caloriesKcal : sum), 0);
  const protein = scans.reduce((sum, s) => (typeof s.proteinG === 'number' ? sum + s.proteinG : sum), 0);
  const parts = [];
  if (profile?.dailyCalorieTarget) parts.push(`${formatNumber(Math.max(0, profile.dailyCalorieTarget - kcal))} kcal of ${formatNumber(profile.dailyCalorieTarget)} left`);
  if (profile?.proteinTargetG) parts.push(`${formatNumber(Math.max(0, profile.proteinTargetG - protein))} g of ${formatNumber(profile.proteinTargetG)} g protein`);
  const water = waterAnswer();
  return parts.length ? `${parts.join(', ')}. ${water}` : water;
}

async function foodAnswer(query) {
  const profile = getActiveProfile();
  const name = query
    .replace(/^(is|are|can i (eat|have|drink)|should i (eat|have|drink)|what about|how about)\s+/i, '')
    .replace(/\b(okay|ok|alright|safe|good|bad|fine|allowed|healthy)\b[\s\S]*$/i, '')
    .replace(/\bfor (me|us|my profile|my diabetes|diabetes|a diabetic|bp|blood pressure|cholesterol)\b[\s\S]*$/i, '')
    .replace(/[?.!,]+$/g, '')
    .trim();
  if (!name) return null;

  let food = null;
  try {
    const res = await api.searchFoods(name, '', 0);
    food = (res?.items || [])[0] || null;
  } catch {
    return `I could not reach the food database just now, so I will not guess about "${name}".`;
  }
  if (!food) return `I do not have "${name}" in the catalogue yet. Scan it and I can read the label or the plate.`;

  const result = evaluateFood(food, profile);
  if (result.level === 'ok') {
    return `${food.name} does not trip any rule on ${profile?.fullName?.split(' ')[0] || 'this'} profile. ${typeof food.caloriesPer100g === 'number' ? `${formatNumber(food.caloriesPer100g)} kcal per 100 g.` : ''}`.trim();
  }
  const label = flagLabel(result);
  const detail = result.flags[0]?.detail || '';
  const swap = result.swap ? ` A closer fit: ${result.swap}.` : '';
  return `${food.name} — ${label.toLowerCase()}${detail ? ` (${detail})` : ''}.${swap}`;
}

async function answer(text) {
  const q = text.toLowerCase();
  if (/\bwater\b|\bhydrat/.test(q)) return waterAnswer();
  if (/\bscan|\bate\b|\bmeals?\b|\bwhat did i\b/.test(q)) return scansAnswer();
  if (/\bleft\b|\bremain|\bhow much more\b|\btargets?\b/.test(q)) return remainingAnswer();
  if (/\bplan\b|\bshould i eat\b|\bsuggest|\bwhat should\b/.test(q)) {
    const briefing = buildBriefing({ profile: getActiveProfile(), scans: getState().recentScans || [], hydration: getState().hydration || {} });
    return briefing.lines[0] || briefing.headline;
  }
  if (/^(is|can i|should i|what about)/.test(q)) {
    const foodReply = await foodAnswer(text);
    if (foodReply) return foodReply;
  }
  // Last resort: a food lookup on the whole sentence.
  const foodReply = await foodAnswer(text);
  return foodReply || 'I can answer from your logs — water, today\'s scans, what is left of your targets, or whether a food fits this profile.';
}

export function mountNutriAi() {
  const host = document.createElement('div');
  host.className = 'fixed z-40 right-4 bottom-24 md:right-6 md:bottom-6 flex flex-col items-end gap-3';
  host.innerHTML = `
    <section id="nutri-ai-panel" class="hidden w-[calc(100vw-2rem)] max-w-[380px] max-h-[70vh] flex-col rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container shadow-ambient-lg overflow-hidden" aria-label="Nutri AI assistant">
      <header class="flex items-center justify-between gap-2 px-4 py-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div class="flex items-center gap-2">
          <span class="w-7 h-7 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center">${icon('leaf', 'w-4 h-4')}</span>
          <div>
            <p class="text-label-lg font-semibold leading-tight">Nutri AI</p>
            <p class="text-label-sm font-normal text-light-on-surface-variant dark:text-dark-on-surface-variant">Answers from your logs</p>
          </div>
        </div>
        <button type="button" id="nutri-ai-close" class="w-9 h-9 rounded-full flex items-center justify-center hover:bg-light-surface-container dark:hover:bg-dark-surface-container" aria-label="Close assistant">${icon('x', 'w-4 h-4')}</button>
      </header>

      <div id="nutri-ai-log" class="flex-1 overflow-y-auto px-4 py-3 space-y-3" role="log" aria-live="polite"></div>

      <div class="px-3 pb-3 space-y-2 border-t border-light-outline-variant dark:border-dark-outline-variant pt-2">
        <div class="flex gap-1.5 overflow-x-auto no-scrollbar">
          ${SUGGESTIONS.map((s) => `<button type="button" data-ai-suggest="${escapeHtml(s)}" class="shrink-0 px-2.5 py-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-sm font-normal hover:bg-light-surface-container dark:hover:bg-dark-surface-container">${escapeHtml(s)}</button>`).join('')}
        </div>
        <form id="nutri-ai-form" class="flex items-center gap-2">
          <label for="nutri-ai-input" class="sr-only">Ask Nutri AI</label>
          <input id="nutri-ai-input" type="text" autocomplete="off" placeholder="Ask about your day…" class="flex-1 min-h-[40px] rounded-full border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-body-sm px-4" />
          <button type="submit" class="w-10 h-10 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0" aria-label="Send">${icon('arrow-right', 'w-4 h-4')}</button>
        </form>
      </div>
    </section>

    <button type="button" id="nutri-ai-fab" class="relative w-14 h-14 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-ambient-lg flex items-center justify-center ring-1 ring-black/5 dark:ring-white/10 hover:scale-[1.03] transition-transform" aria-label="Ask Nutri AI" aria-expanded="false">
      ${icon('leaf', 'w-6 h-6')}
      <span id="nutri-ai-dot" class="hidden absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-concern ring-2 ring-light-surface dark:ring-dark-surface"></span>
    </button>
  `;
  document.body.appendChild(host);

  const panel = host.querySelector('#nutri-ai-panel');
  const fab = host.querySelector('#nutri-ai-fab');
  const log = host.querySelector('#nutri-ai-log');
  const form = host.querySelector('#nutri-ai-form');
  const input = host.querySelector('#nutri-ai-input');

  const bubble = (text, from = 'ai') => {
    const el = document.createElement('div');
    el.className =
      from === 'ai'
        ? 'max-w-[92%] rounded-lg rounded-tl-sm bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-body-sm'
        : 'max-w-[92%] ml-auto rounded-lg rounded-tr-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-3 py-2 text-body-sm';
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  };

  // A quiet dot when today holds something the profile flagged.
  const refreshDot = () => {
    const dot = host.querySelector('#nutri-ai-dot');
    if (!dot) return;
    const flagged = todayScans().some((s) => s.suitabilityStatus === 'AVOID');
    dot.classList.toggle('hidden', !flagged);
  };
  refreshDot();

  let greeted = false;
  const open = () => {
    panel.classList.remove('hidden');
    panel.classList.add('flex');
    fab.setAttribute('aria-expanded', 'true');
    refreshDot();
    if (!greeted) {
      greeted = true;
      const briefing = buildBriefing({ profile: getActiveProfile(), scans: getState().recentScans || [], hydration: getState().hydration || {} });
      bubble(`${briefing.headline} ${briefing.lines[0] || ''}`.trim());
    }
    setTimeout(() => input.focus(), 60);
  };
  const close = () => {
    panel.classList.add('hidden');
    panel.classList.remove('flex');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus();
  };

  fab.addEventListener('click', () => (panel.classList.contains('hidden') ? open() : close()));
  host.querySelector('#nutri-ai-close').addEventListener('click', close);
  host.querySelectorAll('[data-ai-suggest]').forEach((btn) => {
    btn.addEventListener('click', () => send(btn.dataset.aiSuggest));
  });

  async function send(text) {
    const question = (text || input.value || '').trim();
    if (!question) return;
    bubble(question, 'me');
    input.value = '';
    const thinking = document.createElement('div');
    thinking.className = 'max-w-[92%] rounded-lg rounded-tl-sm bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-body-sm opacity-60';
    thinking.textContent = 'Checking your logs…';
    log.appendChild(thinking);
    log.scrollTop = log.scrollHeight;
    let reply;
    try {
      reply = await answer(question);
    } catch {
      reply = 'Something went wrong reading your data just now.';
    }
    thinking.remove();
    bubble(reply);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    send();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.classList.contains('hidden')) close();
  });

  return {
    destroy: () => host.remove(),
    setVisible(visible) {
      host.classList.toggle('hidden', !visible);
      if (!visible) close();
    },
  };
}
