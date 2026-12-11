import { icon } from '../utils/icons.js';
import { escapeHtml } from '../utils/a11y.js';

export function showToast(message, type = 'info', duration = 3800) {
  const root = document.getElementById('toast-root');
  if (!root) return;

  const palette = {
    success: 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container border-light-primary/30 dark:border-dark-primary/30',
    error: 'bg-concern-container text-on-concern-container border-concern/30 dark:bg-dark-error-container dark:text-dark-on-error-container',
    warning: 'bg-moderation-container text-on-moderation-container border-moderation/30',
    info: 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant',
  };

  const iconName = type === 'success' ? 'check-circle' : type === 'error' ? 'shield-alert' : type === 'warning' ? 'alert' : 'info';

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-md border shadow-ambient-lg text-body-md transition-all duration-surface-enter ${palette[type] || palette.info}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    ${icon(iconName, 'w-5 h-5')}
    <span class="flex-1 font-medium">${escapeHtml(message)}</span>
    <button type="button" class="p-1 rounded-full hover:opacity-75" aria-label="Dismiss notification">
      ${icon('x', 'w-4 h-4')}
    </button>
  `;

  toast.querySelector('button').addEventListener('click', () => toast.remove());
  root.appendChild(toast);

  if (duration > 0) {
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      setTimeout(() => toast.remove(), 220);
    }, duration);
  }
}

export function showConfirmDialog({ title, message, confirmText = 'Confirm', cancelText = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    const root = document.getElementById('modal-root');
    if (!root) return resolve(false);

    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-50 bg-light-scrim/50 dark:bg-dark-scrim/70 backdrop-blur-sm flex items-center justify-center p-4';
    overlay.innerHTML = `
      <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" class="w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-6 shadow-ambient-lg">
        <h2 id="confirm-title" class="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface mb-2">${escapeHtml(title)}</h2>
        <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mb-6">${escapeHtml(message)}</p>
        <div class="flex items-center justify-end gap-3">
          <button type="button" data-action="cancel" class="min-h-[44px] px-5 py-2.5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
            ${escapeHtml(cancelText)}
          </button>
          <button type="button" data-action="confirm" class="min-h-[44px] px-5 py-2.5 rounded-full text-label-lg ${danger ? 'bg-concern text-on-concern' : 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'} hover:opacity-95">
            ${escapeHtml(confirmText)}
          </button>
        </div>
      </div>
    `;

    const cleanup = (val) => {
      overlay.remove();
      resolve(val);
    };

    overlay.querySelector('[data-action="cancel"]').addEventListener('click', () => cleanup(false));
    overlay.querySelector('[data-action="confirm"]').addEventListener('click', () => cleanup(true));
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) cleanup(false);
    });

    root.appendChild(overlay);
    overlay.querySelector('[data-action="confirm"]').focus();
  });
}
