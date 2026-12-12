/**
 * Nutri Coach — a deterministic briefing from the user's own logs.
 *
 * No model, no network: every sentence is derived from numbers the app already
 * holds (today's scans, the water log, the active profile). If a value is
 * missing it stays silent rather than guessing.
 */

import { dailyLimits } from './profileRules.js';

const n = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

function sum(items, key) {
  const values = items.map((i) => n(i[key])).filter((v) => v !== null);
  return values.length ? values.reduce((a, b) => a + b, 0) : null;
}

function sameDay(iso, ref) {
  if (!iso) return false;
  const d = new Date(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth() && d.getDate() === ref.getDate();
}

/**
 * @param {{profile: object|null, scans: object[], hydration: object, now?: Date}} input
 * @returns {{greeting: string, headline: string, lines: string[], action: {label: string, href: string}|null, empty: boolean}}
 */
export function buildBriefing({ profile, scans = [], hydration = {}, now = new Date() }) {
  const today = scans.filter((s) => sameDay(s.scannedAt, now));
  const consumed = n(hydration.consumedMl) || 0;
  const target = n(hydration.targetMl) || n(profile?.dailyWaterTargetMl) || 2500;
  const waterPct = Math.min(100, Math.round((consumed / Math.max(1, target)) * 100));

  const hour = now.getHours();
  const firstName = (profile?.fullName || '').split(' ')[0];

  const lines = [];
  let action = null;

  if (!today.length) {
    return {
      greeting: firstName ? `Morning, ${firstName}` : 'Today',
      headline: 'Nothing scanned yet today.',
      lines: [
        consumed > 0
          ? `Water is at ${consumed.toLocaleString('en-IN')} ml of ${target.toLocaleString('en-IN')} ml.`
          : 'No water logged yet either.',
        'One photo of a meal is enough to start — the numbers come from the food, not from you typing them.',
      ],
      action: { label: 'Scan a meal', href: 'scanner' },
      empty: true,
    };
  }

  const flagged = today.filter((s) => s.suitabilityStatus === 'AVOID' || s.suitabilityStatus === 'MODERATION');
  const avoid = today.filter((s) => s.suitabilityStatus === 'AVOID');
  const calories = sum(today, 'caloriesKcal');
  const protein = sum(today, 'proteinG');
  const proteinTarget = n(profile?.proteinTargetG);

  // 1. Anything that conflicts with the profile comes first.
  if (avoid.length) {
    const names = avoid.map((s) => s.foodName).filter(Boolean);
    const allergyList = (profile?.allergies || []).join(', ');
    lines.push(
      allergyList
        ? `${names.slice(0, 2).join(' and ')} ${names.length > 1 ? 'were' : 'was'} flagged against the allergies on this profile (${allergyList}).`
        : `${names.slice(0, 2).join(' and ')} ${names.length > 1 ? 'were' : 'was'} flagged — open the analysis to see which nutrient caused it.`
    );
    action = action || { label: 'See a swap', href: 'alternatives' };
  } else if (flagged.length) {
    const names = flagged.map((s) => s.foodName).filter(Boolean);
    lines.push(`${names.slice(0, 2).join(' and ')} came back as "in moderation" for ${firstName || 'this profile'}.`);
    action = action || { label: 'See a swap', href: 'alternatives' };
  }

  // 2. Water, but only when it is worth mentioning for the hour.
  if (waterPct < 50 && hour >= 12) {
    lines.push(`Water is at ${waterPct}% of your ${target.toLocaleString('en-IN')} ml target.`);
    action = action || { label: 'Log water', href: 'home' };
  } else if (waterPct >= 100) {
    lines.push(`Water target met — ${consumed.toLocaleString('en-IN')} ml logged.`);
  }

  // 3. Sugar or sodium against the profile's daily limit.
  const limits = dailyLimits(profile);
  const sugar = sum(today, 'sugarG');
  const sodium = sum(today, 'sodiumMg');
  if (limits.sugarG && sugar !== null && sugar > limits.sugarG * 0.8) {
    lines.push(`Sugar today is ${Math.round(sugar)} g against a ${limits.sugarG} g limit for this profile.`);
    action = action || { label: 'See lower-sugar swaps', href: 'alternatives' };
  } else if (limits.sodiumMg && sodium !== null && sodium > limits.sodiumMg * 0.8) {
    lines.push(`Sodium today is ${Math.round(sodium)} mg against a ${limits.sodiumMg} mg limit for this profile.`);
    action = action || { label: 'See lower-salt swaps', href: 'alternatives' };
  }

  // 4. Protein against the profile target, evening only.
  if (protein !== null && proteinTarget && hour >= 16 && protein < proteinTarget * 0.6) {
    lines.push(`Protein is at ${Math.round(protein)} g of ${Math.round(proteinTarget)} g for the day.`);
    action = action || { label: 'Find a high-protein food', href: 'explore?q=d%20al' };
  }

  if (!lines.length) {
    lines.push(
      calories !== null
        ? `${today.length} ${today.length === 1 ? 'meal' : 'meals'} scanned, ${Math.round(calories)} kcal so far, nothing flagged.`
        : `${today.length} ${today.length === 1 ? 'meal' : 'meals'} scanned today, nothing flagged.`
    );
    action = { label: 'Scan another meal', href: 'scanner' };
  }

  const headline = avoid.length
    ? `${avoid.length} ${avoid.length === 1 ? 'item does' : 'items do'} not fit this profile.`
    : flagged.length
      ? `${flagged.length} of ${today.length} ${today.length === 1 ? 'meal needs' : 'meals need'} a second look.`
      : `Nothing flagged today — ${today.length} ${today.length === 1 ? 'meal' : 'meals'} logged.`;

  return {
    greeting: firstName ? `Afternoon, ${firstName}` : 'Today',
    headline,
    lines: lines.slice(0, 3),
    action,
    empty: false,
  };
}
