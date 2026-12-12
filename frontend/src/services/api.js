import { getState, clearSession } from '../state/store.js';

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export const API_BASE = RAW_API_BASE;
export const API_ORIGIN = RAW_API_BASE.startsWith('http')
  ? (RAW_API_BASE.endsWith('/api') ? RAW_API_BASE.slice(0, -4) : new URL(RAW_API_BASE).origin)
  : '';

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  if (!navigator.onLine && !options.allowOffline) {
    throw new ApiError('You are currently offline. Please check your internet connection.', 0);
  }

  const { token } = getState();
  const headers = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    signal: options.signal,
  });

  if (response.status === 401 && !path.startsWith('/auth/')) {
    clearSession();
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  if (isJson) {
    data = await response.json().catch(() => null);
  } else {
    data = await response.text().catch(() => null);
  }

  // A 200 that is not JSON means the request never reached the API — usually a
  // host serving its SPA fallback. Fail loudly instead of storing HTML as data.
  if (response.ok && !isJson) {
    throw new ApiError(
      'The server sent an unexpected response. Check that the app is pointed at the API.',
      response.status,
      data
    );
  }

  if (!response.ok) {
    const msg = (data && (data.message || data.error)) || `Request failed (${response.status})`;
    throw new ApiError(msg, response.status, data);
  }

  return data;
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  googleConfig: () => request('/auth/google/config'),
  googleLogin: (credential) => request('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  updateAccount: (payload) => request('/account', { method: 'PUT', body: JSON.stringify(payload) }),

  // Profiles & Family
  getProfiles: () => request('/profiles'),
  createProfile: (payload) => request('/profiles', { method: 'POST', body: JSON.stringify(payload) }),
  updateProfile: (id, payload) => request(`/profiles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProfile: (id) => request(`/profiles/${id}`, { method: 'DELETE' }),
  addAllergy: (profileId, allergen) => request(`/profiles/${profileId}/allergies`, { method: 'POST', body: JSON.stringify({ allergen }) }),

  // Hydration
  getHydration: (profileId, date) => request(`/hydration?profileId=${profileId}&date=${encodeURIComponent(date)}`),
  addHydration: (payload) => request('/hydration', { method: 'POST', body: JSON.stringify(payload) }),
  undoHydration: (entryId, profileId) => request(`/hydration/${entryId}?profileId=${profileId}`, { method: 'DELETE' }),
  updateHydrationTarget: (profileId, targetMl) => request(`/profiles/${profileId}/hydration-target`, { method: 'PUT', body: JSON.stringify({ targetMl }) }),

  // Food Scanning & Search
  recognizeImage: (formData, signal) => request('/scan/recognize', { method: 'POST', body: formData, signal }),
  recognizeUrl: (imageUrl, profileId, signal) => request('/scan/recognize-url', { method: 'POST', body: JSON.stringify({ imageUrl, profileId }), signal }),
  lookupBarcode: (barcode, signal) => request(`/foods/barcode/${encodeURIComponent(barcode)}`, { signal }),
  parseOcrLabel: (payload) => request('/scan/ocr-parse', { method: 'POST', body: JSON.stringify(payload) }),
  searchFoods: (query, category = '', page = 0, signal) =>
    request(`/foods/search?q=${encodeURIComponent(query)}&category=${encodeURIComponent(category)}&page=${page}`, { signal }),
  exploreFoods: (category = '', page = 0, signal) =>
    request(`/foods/explore?category=${encodeURIComponent(category)}&page=${page}`, { signal }),

  // Analysis & Alternatives
  analyzeFood: (payload) => request('/analysis', { method: 'POST', body: JSON.stringify(payload) }),
  recalculateServing: (payload) => request('/analysis/recalculate', { method: 'POST', body: JSON.stringify(payload) }),
  getAlternatives: (payload) => request('/alternatives', { method: 'POST', body: JSON.stringify(payload) }),

  // History & Favourites
  getHistory: (profileId, params = {}) => {
    const qs = new URLSearchParams({ profileId, ...params }).toString();
    return request(`/history?${qs}`);
  },
  saveScan: (payload) => request('/history', { method: 'POST', body: JSON.stringify(payload) }),
  getScanById: (id, profileId) => request(`/history/${id}?profileId=${profileId}`),
  deleteScan: (id, profileId) => request(`/history/${id}?profileId=${profileId}`, { method: 'DELETE' }),
  toggleFavourite: (profileId, payload) => request(`/favourites/toggle?profileId=${profileId}`, { method: 'POST', body: JSON.stringify(payload) }),
  getFavourites: (profileId) => request(`/favourites?profileId=${profileId}`),
  saveAlternative: (profileId, payload) => request(`/saved-alternatives?profileId=${profileId}`, { method: 'POST', body: JSON.stringify(payload) }),
  getSavedAlternatives: (profileId) => request(`/saved-alternatives?profileId=${profileId}`),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (payload) => request('/settings', { method: 'PUT', body: JSON.stringify(payload) }),
};
