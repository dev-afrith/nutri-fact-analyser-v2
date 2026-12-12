/**
 * Client-side profile checks.
 *
 * Instant, honest signals for search and browsing. The Java SuitabilityService
 * stays authoritative once a scan is analysed; these rules only read nutrient
 * values the food already reports, and say nothing when the data is missing.
 */

const ALLERGEN_KEYWORDS = {
  peanuts: ['peanut', 'groundnut', 'chikki', 'satay'],
  'tree nuts': ['almond', 'cashew', 'pista', 'pistachio', 'walnut', 'hazelnut', 'pecan'],
  'milk / dairy': ['milk', 'curd', 'yogurt', 'yoghurt', 'paneer', 'cheese', 'butter', 'ghee', 'lassi', 'buttermilk', 'kheer', 'malai'],
  eggs: ['egg', 'omelette', 'mayonnaise'],
  soy: ['soy', 'soya', 'tofu', 'edamame'],
  'wheat / gluten': ['wheat', 'maida', 'atta', 'bread', 'roti', 'chapati', 'paratha', 'naan', 'pasta', 'noodle', 'rava', 'semolina', 'biscuit', 'cake'],
  'fish / shellfish': ['fish', 'prawn', 'shrimp', 'crab', 'lobster', 'squid', 'mackerel', 'sardine'],
  sesame: ['sesame', 'til ', 'tahini'],
  banana: ['banana', 'kela'],
};

const GLUTEN_KEYWORDS = ['wheat', 'maida', 'atta', 'bread', 'roti', 'chapati', 'paratha', 'naan', 'pasta', 'noodle', 'ravi', 'rava', 'semolina', 'biscuit', 'cake', 'dosa', 'idli'];
const DAIRY_KEYWORDS = ['milk', 'curd', 'yogurt', 'yoghurt', 'paneer', 'cheese', 'butter', 'ghee', 'lassi', 'buttermilk', 'kheer', 'malai', 'ice cream'];
const JUICE_KEYWORDS = ['juice', 'sherbet', 'squash', 'cola', 'soda', 'fanta', 'pepsi', 'sprite', 'energy drink'];
const REFINED_KEYWORDS = ['white rice', 'maida', 'sugar', 'jaggery', 'honey', 'sweet', 'halwa', 'laddu', 'barfi', 'cake', 'biscuit', 'chocolate', 'jam', 'syrup'];

const SWAPS = [
  { test: (f) => JUICE_KEYWORDS.some((k) => f.haystack.includes(k)), diabetes: 'Water, salted buttermilk, or lime water without sugar' },
  { test: (f) => /white rice|rice/.test(f.haystack), diabetes: 'Ragi, millet or brown rice at the same portion' },
  { test: (f) => /sweet|halwa|laddu|barfi|jam|syrup|chocolate/.test(f.haystack), diabetes: 'A whole fruit such as guava or papaya' },
  { test: (f) => /pickle|papad|namkeen|chips|instant/.test(f.haystack), bp: 'Fresh fruit, or unsalted nuts' },
  { test: (f) => /butter|ghee|cream|cheese/.test(f.haystack), cholesterol: 'Curd or a nut paste' },
];

/** Daily guidance limits, shown only for the conditions on the profile. */
export const DAILY_LIMITS = { sugarG: 25, sodiumMg: 2000, satFatG: 20 };

export function dailyLimits(profile) {
  const c = (profile?.conditions || []).join(' ').toLowerCase();
  const limits = {};
  if (c.includes('diabet') || c.includes('blood sugar')) limits.sugarG = DAILY_LIMITS.sugarG;
  if (c.includes('blood pressure') || c.includes('hypertension')) limits.sodiumMg = DAILY_LIMITS.sodiumMg;
  if (c.includes('cholesterol')) limits.satFatG = DAILY_LIMITS.satFatG;
  return limits;
}

/** Conditions the user has silenced in Settings. */
export function mutedConditions() {
  try {
    const raw = JSON.parse(localStorage.getItem('nfa_muted_flags') || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function setMutedConditions(list) {
  localStorage.setItem('nfa_muted_flags', JSON.stringify(Array.isArray(list) ? list : []));
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** Reads per-100 g values from a search result or an analysed serving. */
export function per100(food) {
  if (!food) return {};
  const grams = num(food.servingGrams) || 100;
  const scale = (v, key) => {
    const per100 = num(food[key]);
    if (per100 !== null) return per100;
    const serving = num(food[key.replace('Per100g', '').replace('Mg', '')]);
    return null;
  };
  const pick = (per100Key, servingKey, factor = 1) => {
    const p = num(food[per100Key]);
    if (p !== null) return p;
    const s = num(food[servingKey]);
    return s === null ? null : (s / grams) * 100 * factor;
  };
  return {
    sugar: pick('sugarPer100g', 'sugarG'),
    carbs: pick('carbsPer100g', 'carbsG'),
    sodium: pick('sodiumMgPer100g', 'sodiumMg'),
    satFat: pick('saturatedFatPer100g', 'saturatedFatG'),
    potassium: pick('potassiumMgPer100g', 'potassiumMg'),
    calories: pick('caloriesPer100g', 'caloriesKcal'),
  };
}

function text(food) {
  return [food?.name, food?.foodName, food?.category, food?.ingredientsText, food?.allergenTags, food?.brand]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function hasAny(haystack, keywords) {
  return keywords.some((k) => haystack.includes(k));
}

/**
 * @returns {{level: 'avoid'|'caution'|'ok', flags: {level: string, label: string, detail: string}[], swap: string|null}}
 */
export function evaluateFood(food, profile) {
  const flags = [];
  if (!profile) return { level: 'ok', flags, swap: null };

  const haystack = text(food);
  const values = per100(food);
  const muted = mutedConditions().map((m) => String(m).toLowerCase());
  const conditions = (profile.conditions || [])
    .map((c) => String(c).toLowerCase())
    .filter((c) => !muted.some((m) => c.includes(m) || m.includes(c)));
  const allergies = (profile.allergies || []).map((a) => String(a).toLowerCase());
  const has = (needle) => conditions.some((c) => c.includes(needle));
  const diabetic = has('diabet') || has('blood sugar');
  const bp = has('blood pressure') || has('hypertension');
  const cholesterol = has('cholesterol') || has('heart');
  const kidney = has('kidney');
  const lactose = has('lactose');
  const glutenFree = has('gluten');

  // Allergens first: these are the only hard stops.
  allergies.forEach((allergy) => {
    const words = ALLERGEN_KEYWORDS[allergy];
    if (words && hasAny(haystack, words)) {
      flags.push({ level: 'avoid', label: 'Allergen', detail: `Contains something from your ${allergy} allergy` });
    }
  });

  if (lactose && (hasAny(haystack, DAIRY_KEYWORDS) || String(food?.category || '').toLowerCase() === 'dairy')) {
    flags.push({ level: 'avoid', label: 'Dairy', detail: 'Lactose intolerance on this profile' });
  }
  if (glutenFree && hasAny(haystack, GLUTEN_KEYWORDS)) {
    flags.push({ level: 'avoid', label: 'Gluten', detail: 'Gluten restriction on this profile' });
  }

  if (diabetic && values.sugar !== null) {
    if (values.sugar >= 20) flags.push({ level: 'avoid', label: 'High sugar', detail: `${Math.round(values.sugar)} g sugar per 100 g` });
    else if (values.sugar >= 10) flags.push({ level: 'caution', label: 'Watch sugar', detail: `${Math.round(values.sugar)} g sugar per 100 g` });
  }
  if (diabetic && values.carbs !== null && values.carbs >= 60) {
    flags.push({ level: 'caution', label: 'High carb', detail: `${Math.round(values.carbs)} g carbohydrate per 100 g` });
  }
  if (diabetic && hasAny(haystack, JUICE_KEYWORDS) && !flags.some((f) => f.label === 'High sugar')) {
    // A 330 ml can is 3.3 servings of 100 ml; a per-100 g threshold under-calls it.
    const isSweet = values.sugar !== null && values.sugar >= 8;
    flags.push({
      level: isSweet ? 'avoid' : 'caution',
      label: isSweet ? 'Sugary drink' : 'Sweet drink',
      detail: values.sugar !== null ? `${Math.round(values.sugar)} g sugar per 100 ml` : 'Juices and soft drinks raise blood sugar quickly',
    });
  }
  if (diabetic && hasAny(haystack, REFINED_KEYWORDS) && !flags.some((f) => f.level !== 'ok' && f.label !== 'Allergen')) {
    flags.push({ level: 'caution', label: 'Refined', detail: 'Refined flour or added sugar in this food' });
  }
  if (bp && values.sodium !== null) {
    if (values.sodium >= 600) flags.push({ level: 'avoid', label: 'High sodium', detail: `${Math.round(values.sodium)} mg sodium per 100 g` });
    else if (values.sodium >= 300) flags.push({ level: 'caution', label: 'Watch sodium', detail: `${Math.round(values.sodium)} mg sodium per 100 g` });
  }
  if (cholesterol && values.satFat !== null) {
    if (values.satFat >= 10) flags.push({ level: 'avoid', label: 'High saturated fat', detail: `${values.satFat.toFixed(1)} g saturated fat per 100 g` });
    else if (values.satFat >= 5) flags.push({ level: 'caution', label: 'Watch saturated fat', detail: `${values.satFat.toFixed(1)} g per 100 g` });
  }
  if (kidney && values.potassium !== null && values.potassium >= 300) {
    flags.push({ level: values.potassium >= 500 ? 'avoid' : 'caution', label: 'High potassium', detail: `${Math.round(values.potassium)} mg potassium per 100 g` });
  }

  // Never stack duplicates of the same message.
  const seen = new Set();
  const unique = flags.filter((f) => (seen.has(f.label) ? false : seen.add(f.label)));

  const level = unique.some((f) => f.level === 'avoid') ? 'avoid' : unique.length ? 'caution' : 'ok';
  const swapEntry = SWAPS.find((s) => s.test({ haystack }) && (
    (diabetic && s.diabetes) || (bp && s.bp) || (cholesterol && s.cholesterol)
  ));
  const swap = swapEntry ? swapEntry.diabetes || swapEntry.bp || swapEntry.cholesterol : null;

  return { level, flags: unique, swap };
}

/** Short label for a card, e.g. "High sugar". */
export function flagLabel(result) {
  if (!result || result.level === 'ok') return '';
  const first = result.flags.find((f) => f.level === result.level) || result.flags[0];
  return first ? first.label : '';
}
