const THEME_KEY = 'nfa_theme_preference';

export function getThemePreference() {
  return localStorage.getItem(THEME_KEY) || 'system';
}

export function resolveEffectiveTheme(pref) {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(pref = getThemePreference()) {
  localStorage.setItem(THEME_KEY, pref);
  const effective = resolveEffectiveTheme(pref);
  const root = document.documentElement;
  if (effective === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', effective === 'dark' ? '#0B1120' : '#006948');
  }
  return effective;
}

export function initThemeListener(onChange) {
  applyTheme();
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', () => {
    if (getThemePreference() === 'system') {
      const effective = applyTheme('system');
      if (onChange) onChange(effective);
    }
  });
}

export function cycleTheme() {
  const current = resolveEffectiveTheme(getThemePreference());
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}
