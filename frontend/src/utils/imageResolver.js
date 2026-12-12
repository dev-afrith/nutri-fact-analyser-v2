import { API_ORIGIN } from '../services/api.js';

// Note: curd/yogurt has no entry on purpose — /images/foods/curd.jpg is a
// photograph of paneer. Until a real curd photo replaces it, those foods fall
// back to the neutral placeholder rather than showing the wrong dish.
const LOCAL_FOOD_MAP = [
  { keywords: ['masala dosa', 'dosa'], path: '/images/foods/masala-dosa.jpg' },
  { keywords: ['idli', 'ragi idli'], path: '/images/foods/idli.jpg' },
  { keywords: ['pongal', 'ven pongal'], path: '/images/foods/pongal.jpg' },
  { keywords: ['sambar'], path: '/images/foods/sambar.jpg' },
  { keywords: ['biryani'], path: '/images/foods/biryani.jpg' },
  { keywords: ['plain drinking water', 'mineral water', 'sparkling water', 'drinking water', 'tap water'], path: '/images/foods/water.jpg' },
  { keywords: ['ragi', 'koozh'], path: '/images/foods/ragi.jpg' },
  { keywords: ['moong dal', 'moong'], path: '/images/foods/moong-dal.jpg' },
  { keywords: ['chana', 'sundal', 'bengal gram'], path: '/images/foods/chana.jpg' },
  { keywords: ['chapati', 'roti'], path: '/images/foods/chapati.jpg' },
  { keywords: ['sweet potato'], path: '/images/foods/sweet-potato.jpg' },
  { keywords: ['banana'], path: '/images/foods/banana.jpg' },
  { keywords: ['apple'], path: '/images/foods/apple.jpg' },
  { keywords: ['orange'], path: '/images/foods/orange.jpg' },
  { keywords: ['mango'], path: '/images/foods/mango.jpg' },
  { keywords: ['guava'], path: '/images/foods/guava.jpg' },
  { keywords: ['grape'], path: '/images/foods/grapes.jpg' },
  { keywords: ['papaya'], path: '/images/foods/papaya.jpg' },
  { keywords: ['pomegranate'], path: '/images/foods/pomegranate.jpg' },
  { keywords: ['watermelon'], path: '/images/foods/watermelon.jpg' },
  { keywords: ['strawberry'], path: '/images/foods/strawberry.jpg' },
  { keywords: ['avocado'], path: '/images/foods/avocado.jpg' },
  { keywords: ['carrot'], path: '/images/foods/carrot.jpg' },
  { keywords: ['tomato'], path: '/images/foods/tomato.jpg' },
  { keywords: ['spinach', 'palak'], path: '/images/foods/spinach.jpg' },
  { keywords: ['cucumber'], path: '/images/foods/cucumber.jpg' },
  { keywords: ['broccoli'], path: '/images/foods/broccoli.jpg' },
  { keywords: ['plain rice', 'white rice', 'steamed rice', 'cooked rice', 'brown rice', 'basmati rice', 'rice'], path: '/images/foods/rice.jpg', exactOnlyForLast: true },
  { keywords: ['oats', 'oatmeal'], path: '/images/foods/oats.jpg' },
  { keywords: ['quinoa'], path: '/images/foods/quinoa.jpg' },
  { keywords: ['milk'], path: '/images/foods/milk.jpg' },
  { keywords: ['egg', 'eggs'], path: '/images/foods/eggs.jpg' },
  { keywords: ['almond', 'almonds'], path: '/images/foods/almonds.jpg' },
];

const PROCESSED_OR_PACKAGED_REGEX =
  /\b(juice|soda|cola|coca|fanta|sprite|pepsi|lemonade|drink|beverage|chips|chocolate|milkshake|ice\s*cream|biscuit|cookie|candy|bar|syrup|jam|spread|sauce|cracker|cake|pastry|noodles|cereal|branded|nutella|butter|snack|babyfood|baby\s*food|infant|toddler|formula|(?:strawberry|chocolate|banana|mango|almond|soy|oat|flavoured)\s+milk)\b/i;

const COMPOUND_RICE_DISH_REGEX =
  /\b(vegetable\s+rice|veg\s+rice|fried\s+rice|curd\s+rice|lemon\s+rice|tomato\s+rice|tamarind\s+rice|coconut\s+rice|pulao|pilaf|jeera\s+rice|ghee\s+rice|sambar\s+rice|khichdi|pongal)\b/i;

export const NEUTRAL_FALLBACK = '/images/fallbacks/food-placeholder.svg';
export const PACKAGED_FALLBACK = '/images/fallbacks/packaged-placeholder.svg';

export function isFallbackImage(url) {
  return !url || url === NEUTRAL_FALLBACK || url === PACKAGED_FALLBACK;
}

/**
 * Centralized category-aware image resolution:
 * 1. Valid user-uploaded / captured / submitted URL image (blob:, data:image/, https://, /images/)
 * 2. If packaged/processed/beverage and no API product image: neutral packaged-product placeholder
 *    (NEVER substitutes a raw ingredient photo like orange for Fanta Orange or almond for Almond Chocolate)
 * 3. For natural foods & cooked dishes: word-boundary matching against verified local food photographs
 * 4. Neutral botanical placeholder
 */
export function resolveFoodImage(apiOrUserUrl, foodName = '', options = {}) {
  if (apiOrUserUrl && typeof apiOrUserUrl === 'string') {
    const trimmed = apiOrUserUrl.trim();
    if (trimmed.startsWith('/api/scan-images/')) {
      return API_ORIGIN ? `${API_ORIGIN}${trimmed}` : trimmed;
    }
    if (
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('data:image/') ||
      trimmed.startsWith('/images/') ||
      trimmed.startsWith('https://')
    ) {
      return trimmed;
    }
  }

  const name = String(foodName || '');
  const isPackagedOrProcessed =
    Boolean(options.isPackaged) ||
    String(options.category || '').toLowerCase() === 'packaged' ||
    PROCESSED_OR_PACKAGED_REGEX.test(name);

  if (isPackagedOrProcessed) {
    return PACKAGED_FALLBACK;
  }

  const lower = name.toLowerCase();
  if (lower) {
    // Never substitute plain white rice for compound rice dishes like vegetable rice or fried rice
    const isCompoundRice = COMPOUND_RICE_DISH_REGEX.test(lower);
    const match = LOCAL_FOOD_MAP.find((entry) => {
      if (isCompoundRice && entry.path === '/images/foods/rice.jpg') return false;
      return entry.keywords.some((kw) => {
        if (entry.exactOnlyForLast && kw === 'rice') {
          return /^(?:plain\s+|white\s+|steamed\s+|cooked\s+|brown\s+|basmati\s+)?rice(?:\s*,.*)?$/i.test(lower.trim());
        }
        return new RegExp(`\\b${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower);
      });
    });
    if (match) return match.path;
  }

  return NEUTRAL_FALLBACK;
}
