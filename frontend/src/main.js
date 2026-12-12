import './styles/main.css';
import { initThemeListener } from './utils/theme.js';
import { getState, setState } from './state/store.js';
import { api } from './services/api.js';
import { killMotion } from './animations/motion.js';
import { mountNutriAi } from './components/nutriAi.js';
import { showToast } from './components/feedback.js';

import { renderLandingPage } from './pages/landing.js';
import { renderLoginPage } from './pages/login.js';
import { renderOnboardingPage } from './pages/onboarding.js';
import { renderHomePage } from './pages/home.js';
import { renderExplorePage } from './pages/explore.js';
import { renderScannerPage } from './pages/scanner.js';
import { renderAnalysisPage } from './pages/analysis.js';
import { renderAlternativesPage } from './pages/alternatives.js';
import { renderHistoryPage } from './pages/history.js';
import { renderProfilePage } from './pages/profile.js';
import { renderSettingsPage } from './pages/settings.js';
import { renderPrivacyPage, renderTermsPage } from './pages/legal.js';

const appRoot = document.getElementById('app');
let activeCleanup = () => {};
let nutriAi = null;

const AI_ROUTES = new Set(['home', 'explore', 'scanner', 'analysis', 'alternatives', 'history', 'profile', 'settings']);

const PROTECTED_ROUTES = new Set(['home', 'onboarding', 'scanner', 'analysis', 'alternatives', 'history', 'profile', 'settings']);

export function navigate(route) {
  window.location.hash = `#${route}`;
}

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) {
    const pathname = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (pathname === 'privacy' || pathname === 'terms') {
      return { route: pathname, queryParams: {} };
    }
  }
  const [path, qs] = raw.split('?');
  const queryParams = {};
  if (qs) {
    new URLSearchParams(qs).forEach((v, k) => {
      queryParams[k] = v;
    });
  }
  return { route: path || '', queryParams };
}

function renderRoute() {
  killMotion();
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = () => {};
  }

  const { route, queryParams } = parseHash();
  const { token } = getState();

  if (PROTECTED_ROUTES.has(route) && !token) {
    navigate('login');
    return;
  }

  switch (route) {
    case '':
      activeCleanup = renderLandingPage(appRoot, navigate);
      break;
    case 'login':
      activeCleanup = renderLoginPage(appRoot, navigate);
      break;
    case 'onboarding':
      activeCleanup = renderOnboardingPage(appRoot, navigate);
      break;
    case 'home':
      activeCleanup = renderHomePage(appRoot, navigate);
      break;
    case 'explore':
      activeCleanup = renderExplorePage(appRoot, navigate, queryParams);
      break;
    case 'scanner':
      activeCleanup = renderScannerPage(appRoot, navigate);
      break;
    case 'analysis':
      activeCleanup = renderAnalysisPage(appRoot, navigate);
      break;
    case 'alternatives':
      activeCleanup = renderAlternativesPage(appRoot, navigate);
      break;
    case 'history':
      activeCleanup = renderHistoryPage(appRoot, navigate);
      break;
    case 'profile':
      activeCleanup = renderProfilePage(appRoot, navigate);
      break;
    case 'settings':
      activeCleanup = renderSettingsPage(appRoot, navigate);
      break;
    case 'privacy':
      activeCleanup = renderPrivacyPage(appRoot);
      break;
    case 'terms':
      activeCleanup = renderTermsPage(appRoot);
      break;
    default:
      activeCleanup = renderLandingPage(appRoot, navigate);
  }
}

async function bootstrap() {
  initThemeListener(() => renderRoute());

  window.addEventListener('online', () => {
    setState({ isOnline: true });
    renderRoute();
  });
  window.addEventListener('offline', () => {
    setState({ isOnline: false });
    renderRoute();
  });

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  const { token } = getState();
  if (token) {
    try {
      const [user, profiles] = await Promise.all([api.me(), api.getProfiles()]);
      setState({
        user,
        profiles: profiles || [],
        activeProfileId: getState().activeProfileId || profiles?.[0]?.id || null,
      });
    } catch (err) {
      // 401 is handled inside api.js by clearing the session. Anything else —
      // a misrouted API, an offline backend — is worth saying out loud.
      if (err && err.status && err.status !== 401) {
        showToast(err.message || 'Could not load your data. Please try again.', 'error');
      }
    }
  }

  window.addEventListener('hashchange', renderRoute);
  renderRoute();

  nutriAi = mountNutriAi();
  const syncAi = () => {
    const { route } = parseHash();
    nutriAi.setVisible(AI_ROUTES.has(route) && Boolean(getState().token));
  };
  window.addEventListener('hashchange', syncAi);
  syncAi();
}

bootstrap();
