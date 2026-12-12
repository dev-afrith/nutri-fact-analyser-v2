import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/a11y.js';
import { resolveFoodImage, NEUTRAL_FALLBACK, PACKAGED_FALLBACK } from '../utils/imageResolver.js';
import { evaluateFood, flagLabel } from '../utils/profileRules.js';

const SOURCE_LABELS = {
  VERIFIED: 'Our food database',
  USDA: 'USDA FoodData Central',
  'USDA FOODDATA CENTRAL': 'USDA FoodData Central',
  PRODUCT_LABEL: 'Product label',
  OCR: 'Read from the label',
  AI_ESTIMATE: 'Estimated from the photo',
  'AI ESTIMATE': 'Estimated from the photo',
  UNAVAILABLE: 'No source',
};

export function sourceLabel(source) {
  if (!source) return SOURCE_LABELS.UNAVAILABLE;
  const key = String(source).toUpperCase();
  if (SOURCE_LABELS[key]) return SOURCE_LABELS[key];
  if (key.includes('USDA')) return SOURCE_LABELS.USDA;
  if (key.includes('AI')) return SOURCE_LABELS.AI_ESTIMATE;
  if (key.includes('LABEL')) return SOURCE_LABELS.PRODUCT_LABEL;
  return 'Our food database';
}

// Kept for existing call sites: a quiet source line, not a badge.
export function sourceBadge(source) {
  return `<span class="text-label-sm font-normal text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80">${escapeHtml(sourceLabel(source))}</span>`;
}

export function suitabilityBadge(status) {
  const map = {
    SUITABLE: { label: 'Suitable', dot: 'bg-light-primary dark:bg-dark-primary' },
    MODERATION: { label: 'In moderation', dot: 'bg-moderation' },
    AVOID: { label: 'Avoid', dot: 'bg-concern' },
    INSUFFICIENT: { label: 'Unknown', dot: 'bg-light-outline dark:bg-dark-outline' },
  };
  const cfg = map[status] || map.INSUFFICIENT;
  return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/95 dark:bg-dark-surface-container/95 backdrop-blur-sm text-label-md font-medium text-light-on-surface dark:text-dark-on-surface">
    <span class="w-1.5 h-1.5 rounded-full ${cfg.dot}"></span>${escapeHtml(cfg.label)}</span>`;
}

export function profileFlag(food, profile) {
  const result = evaluateFood(food, profile);
  if (!result || result.level === 'ok') return '';
  const label = flagLabel(result);
  if (!label) return '';
  const avoid = result.level === 'avoid';
  const cls = avoid ? 'text-concern' : 'text-moderation';
  const dot = avoid ? 'bg-concern' : 'bg-moderation';
  const detail = result.flags[0]?.detail || '';
  return `<span class="inline-flex items-center gap-1.5 text-label-sm font-medium ${cls}" title="${escapeHtml(detail)}">
    <span class="w-1.5 h-1.5 rounded-full ${dot}"></span>${escapeHtml(label)}</span>`;
}

export function profileNotice(food, profile) {
  const result = evaluateFood(food, profile);
  if (!result || result.level === 'ok') return '';
  const avoid = result.level === 'avoid';
  const shell = avoid
    ? 'bg-concern-container border-concern/30 text-on-concern-container dark:bg-dark-error-container/40 dark:text-dark-on-error-container'
    : 'bg-moderation-container border-moderation/30 text-on-moderation-container dark:bg-amber-950/40 dark:text-amber-100';
  return `<div role="status" class="rounded-lg border p-4 space-y-1.5 ${shell}">
    <p class="text-label-md font-semibold">${avoid ? 'Does not fit this profile' : 'Fits with care'}</p>
    <ul class="space-y-1">
      ${result.flags.map((f) => `<li class="text-body-sm">${escapeHtml(f.label)} — ${escapeHtml(f.detail)}</li>`).join('')}
    </ul>
    ${result.swap ? `<p class="text-body-sm">Try instead: ${escapeHtml(result.swap)}</p>` : ''}
  </div>`;
}

export function skeletonCard(count = 3) {
  return Array.from({ length: count })
    .map(
      () => `
      <div class="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
        <div class="h-44 rounded-md skeleton-shimmer mb-4"></div>
        <div class="h-5 w-2/3 rounded skeleton-shimmer mb-2"></div>
        <div class="h-4 w-1/2 rounded skeleton-shimmer"></div>
      </div>`
    )
    .join('');
}

export function emptyState({ iconName = 'search', title, description, actionLabel = '', actionHref = '' }) {
  return `
    <div class="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-8 text-center shadow-ambient">
      <div class="w-14 h-14 mx-auto mb-4 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-primary dark:text-dark-primary flex items-center justify-center">
        ${icon(iconName, 'w-7 h-7')}
      </div>
      <h3 class="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface mb-2">${escapeHtml(title)}</h3>
      <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md mx-auto mb-5">${escapeHtml(description)}</p>
      ${actionLabel ? `<a href="#${actionHref}" class="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg hover:opacity-95">${escapeHtml(actionLabel)}</a>` : ''}
    </div>
  `;
}

export function errorState({ title = 'Something went wrong', message, retryId = 'retry-btn' }) {
  return `
    <div role="alert" class="rounded-xl bg-concern-container/60 dark:bg-dark-error-container/30 border border-concern/30 p-6 text-center">
      <div class="w-12 h-12 mx-auto mb-3 rounded-full bg-concern/15 text-concern dark:text-dark-error flex items-center justify-center">
        ${icon('shield-alert', 'w-6 h-6')}
      </div>
      <h3 class="font-headline text-headline-sm text-on-concern-container dark:text-dark-on-error-container mb-1">${escapeHtml(title)}</h3>
      <p class="text-body-md text-on-concern-container/85 dark:text-dark-on-error-container/85 mb-4">${escapeHtml(message)}</p>
      <button type="button" id="${retryId}" class="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-concern text-on-concern text-label-lg hover:opacity-95">
        ${icon('refresh', 'w-4 h-4')} Try Again
      </button>
    </div>
  `;
}

export function brandLogo(sizeClass = 'w-10 h-10') {
  return `
    <div class="${sizeClass} rounded-xl bg-gradient-to-br from-[#006948] via-[#0F766E] to-[#006398] text-white flex items-center justify-center shadow-sm ring-1 ring-black/10 dark:ring-white/15 shrink-0">
      <svg class="w-[58%] h-[58%]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"></path>
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"></path>
        <circle cx="17.5" cy="6.5" r="1.25" fill="currentColor" stroke="none" opacity="0.85"></circle>
      </svg>
    </div>
  `;
}

export function foodImageWithFallback(src, alt, className = 'w-full h-56 object-cover', eager = false, options = {}) {
  const safeAlt = escapeHtml(alt || 'Food photograph');
  const resolved = resolveFoodImage(src, alt, options);
  const fallback = options.isPackaged ? PACKAGED_FALLBACK : NEUTRAL_FALLBACK;
  const loadingAttr = eager ? 'eager' : 'lazy';
  return `<img src="${escapeHtml(resolved)}" alt="${safeAlt}" loading="${loadingAttr}" decoding="async" class="${className} transition-transform duration-500 ease-out" onerror="if(!this.dataset.fallbackApplied){this.dataset.fallbackApplied='1';this.src='${fallback}';}" />`;
}
