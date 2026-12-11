const LOCAL_FOOD_MAP = [
  { keywords: ['masala dosa', 'dosa'], path: '/images/foods/masala-dosa.jpg' },
  { keywords: ['idli', 'ragi idli'], path: '/images/foods/idli.jpg' },
  { keywords: ['pongal', 'ven pongal'], path: '/images/foods/pongal.svg' },
  { keywords: ['sambar'], path: '/images/foods/sambar.jpg' },
  { keywords: ['ragi', 'koozh'], path: '/images/foods/ragi.jpg' },
  { keywords: ['moong dal', 'moong'], path: '/images/foods/moong-dal.svg' },
  { keywords: ['chana', 'sundal', 'bengal gram'], path: '/images/foods/chana.svg' },
  { keywords: ['chapati', 'roti'], path: '/images/foods/chapati.jpg' },
  { keywords: ['sweet potato'], path: '/images/foods/sweet-potato.svg' },
  { keywords: ['banana'], path: '/images/foods/banana.jpg' },
  { keywords: ['apple'], path: '/images/foods/apple.svg' },
  { keywords: ['orange'], path: '/images/foods/orange.jpg' },
  { keywords: ['mango'], path: '/images/foods/mango.jpg' },
  { keywords: ['guava'], path: '/images/foods/guava.jpg' },
  { keywords: ['grape'], path: '/images/foods/grapes.jpg' },
  { keywords: ['papaya'], path: '/images/foods/papaya.jpg' },
  { keywords: ['pomegranate'], path: '/images/foods/pomegranate.svg' },
  { keywords: ['watermelon'], path: '/images/foods/watermelon.jpg' },
  { keywords: ['strawberry'], path: '/images/foods/strawberry.jpg' },
  { keywords: ['avocado'], path: '/images/foods/avocado.jpg' },
  { keywords: ['carrot'], path: '/images/foods/carrot.jpg' },
  { keywords: ['tomato'], path: '/images/foods/tomato.jpg' },
  { keywords: ['spinach', 'palak'], path: '/images/foods/spinach.jpg' },
  { keywords: ['cucumber'], path: '/images/foods/cucumber.svg' },
  { keywords: ['broccoli'], path: '/images/foods/broccoli.svg' },
  { keywords: ['rice'], path: '/images/foods/rice.jpg' },
  { keywords: ['oat'], path: '/images/foods/oats.svg' },
  { keywords: ['quinoa'], path: '/images/foods/quinoa.svg' },
  { keywords: ['curd', 'yogurt', 'dahi'], path: '/images/foods/curd.jpg' },
  { keywords: ['milk'], path: '/images/foods/milk.svg' },
  { keywords: ['egg'], path: '/images/foods/eggs.jpg' },
  { keywords: ['almond', 'nut'], path: '/images/foods/almonds.svg' },
];

export const NEUTRAL_FALLBACK = '/images/fallbacks/food-placeholder.svg';

/**
 * Centralized image resolution:
 * 1. Valid user-uploaded / captured image (blob:, data:image/, /api/)
 * 2. Valid API-provided product image URL (https://...)
 * 3. Matching local food photograph (/images/foods/*.jpg)
 * 4. Neutral botanical placeholder (/images/fallbacks/food-placeholder.svg)
 */
export function resolveFoodImage(apiOrUserUrl, foodName = '') {
  if (apiOrUserUrl && typeof apiOrUserUrl === 'string') {
    const trimmed = apiOrUserUrl.trim();
    if (trimmed.startsWith('blob:') || trimmed.startsWith('data:image/') || trimmed.startsWith('/images/') || trimmed.startsWith('https://')) {
      return trimmed;
    }
  }

  const lower = String(foodName || '').toLowerCase();
  if (lower) {
    const match = LOCAL_FOOD_MAP.find((entry) => entry.keywords.some((kw) => lower.includes(kw)));
    if (match) return match.path;
  }

  return NEUTRAL_FALLBACK;
}
