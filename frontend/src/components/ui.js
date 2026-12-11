import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/a11y.js';
import { resolveFoodImage, NEUTRAL_FALLBACK, PACKAGED_FALLBACK } from '../utils/imageResolver.js';

export function suitabilityBadge(status) {
  const map = {
    SUITABLE: {
      label: 'Generally Suitable',
      cls: 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container',
      iconName: 'check-circle',
    },
    MODERATION: {
      label: 'Consume in Moderation',
      cls: 'bg-moderation-container text-on-moderation-container dark:bg-amber-950/70 dark:text-amber-200',
      iconName: 'alert',
    },
    AVOID: {
      label: 'Avoid — Allergy / Restriction',
      cls: 'bg-concern-container text-on-concern-container dark:bg-rose-950/70 dark:text-rose-200',
      iconName: 'shield-alert',
    },
    INSUFFICIENT: {
      label: 'Insufficient Information',
      cls: 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant',
      iconName: 'help',
    },
  };
  const cfg = map[status] || map.INSUFFICIENT;
  return `<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-label-md ${cfg.cls}">${icon(cfg.iconName, 'w-3.5 h-3.5')}${escapeHtml(cfg.label)}</span>`;
}

export function sourceBadge(source) {
  const label = source || 'Data Unavailable';
  const isAi = label.toLowerCase().includes('ai');
  const cls = isAi
    ? 'bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-on-tertiary-container dark:text-dark-on-tertiary-container'
    : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container';
  return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-label-sm ${cls}">${icon(isAi ? 'sparkles' : 'check', 'w-3 h-3')}${escapeHtml(label)}</span>`;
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
