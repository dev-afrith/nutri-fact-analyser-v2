const listeners = new Set();

const state = {
  user: null,
  token: localStorage.getItem('nfa_auth_token') || null,
  profiles: [],
  activeProfileId: Number(localStorage.getItem('nfa_active_profile_id')) || null,
  hydration: {
    consumedMl: 0,
    targetMl: 2500,
    entries: [],
    lastUpdatedDate: null,
  },
  recentScans: [],
  currentAnalysis: null,
  currentScanInput: null,
  isOnline: navigator.onLine,
  theme: localStorage.getItem('nfa_theme_preference') || 'system',
};

export function getState() {
  return state;
}

export function getActiveProfile() {
  const list = Array.isArray(state.profiles) ? state.profiles : [];
  return list.find((p) => p.id === state.activeProfileId) || list[0] || null;
}

export function setState(patch) {
  Object.assign(state, patch);
  if (patch.token !== undefined) {
    if (patch.token) {
      localStorage.setItem('nfa_auth_token', patch.token);
    } else {
      localStorage.removeItem('nfa_auth_token');
    }
  }
  if (patch.activeProfileId !== undefined) {
    if (patch.activeProfileId) {
      localStorage.setItem('nfa_active_profile_id', String(patch.activeProfileId));
    } else {
      localStorage.removeItem('nfa_active_profile_id');
    }
  }
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function clearSession() {
  setState({
    user: null,
    token: null,
    profiles: [],
    activeProfileId: null,
    recentScans: [],
    currentAnalysis: null,
    hydration: { consumedMl: 0, targetMl: 2500, entries: [], lastUpdatedDate: null },
  });
}
