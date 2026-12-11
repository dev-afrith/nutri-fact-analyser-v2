import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { setState } from '../state/store.js';
import { showToast } from '../components/feedback.js';
import { initMagneticButtons } from '../animations/motion.js';
import { cycleTheme, resolveEffectiveTheme, getThemePreference } from '../utils/theme.js';

export function renderLoginPage(root, navigate) {
  let mode = 'login'; // 'login' | 'register' | 'forgot'
  let showPassword = false;

  function render() {
    const effectiveTheme = resolveEffectiveTheme(getThemePreference());

    root.innerHTML = `
      <div class="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-light-surface dark:bg-dark-surface botanical-mesh page-enter">
        <!-- Desktop Split-Screen Editorial Botanical Showcase (55%) -->
        <div class="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden p-10 xl:p-14 flex-col justify-between bg-gradient-to-br from-light-primary-container/90 via-light-secondary-container/70 to-light-tertiary-container/65 dark:from-dark-primary-container/50 dark:via-dark-surface-container dark:to-dark-tertiary-container/45 border-r border-light-outline-variant/40 dark:border-dark-outline-variant/40">
          <!-- Ambient decorative orbs -->
          <div class="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-light-primary/15 dark:bg-dark-primary/15 blur-3xl"></div>
          <div class="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-light-tertiary/15 dark:bg-dark-tertiary/15 blur-3xl"></div>

          <div class="relative z-10 flex items-center justify-between">
            <a href="#/" class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-md bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-high flex items-center justify-center shadow-sm border border-light-outline-variant/40">
                ${icon('leaf', 'w-6 h-6 text-light-primary dark:text-dark-primary')}
              </div>
              <div>
                <p class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">Nutri Fact Analyser</p>
                <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Botanical Precision Intelligence</p>
              </div>
            </a>
            <span class="px-3.5 py-1.5 rounded-full glass-panel text-label-md font-semibold text-light-primary dark:text-dark-primary">
              ${icon('sparkles', 'w-3.5 h-3.5 inline mr-1')} Personalized Nutrition
            </span>
          </div>

          <!-- Editorial Layered Food Composition (Dominant Hero + 2 Overlapping Accents) -->
          <div class="relative z-10 my-auto py-8 max-w-xl mx-auto w-full">
            <div class="relative rounded-2xl overflow-hidden shadow-ambient-lg aspect-[16/10] border border-white/60 dark:border-dark-outline-variant/50">
              <img src="/images/foods/idli.jpg" alt="Steamed South Indian Idli with Sambar" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
              <div class="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                <div>
                  <p class="text-label-sm uppercase tracking-wider opacity-90">Tamil Nadu & Global Foods</p>
                  <p class="font-headline text-headline-sm">Real Food Intelligence</p>
                </div>
                <span class="px-3 py-1 rounded-full bg-light-primary text-white font-mono text-label-sm font-semibold shadow-sm">146 kcal / 100g</span>
              </div>
            </div>

            <!-- Overlapping Accent Food Cards -->
            <div class="hidden xl:block absolute -top-5 -right-6 w-36 rounded-xl overflow-hidden shadow-ambient-lg border-2 border-white dark:border-dark-surface-container-high rotate-3">
              <img src="/images/foods/guava.jpg" alt="Fresh Guava" class="w-full h-24 object-cover" />
              <div class="px-2.5 py-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-center">
                <p class="text-[11px] font-semibold text-light-primary dark:text-dark-primary">Vit C · 228 mg</p>
              </div>
            </div>

            <div class="hidden xl:block absolute -top-5 -left-6 w-36 rounded-xl overflow-hidden shadow-ambient-lg border-2 border-white dark:border-dark-surface-container-high -rotate-3">
              <img src="/images/foods/avocado.jpg" alt="Fresh Avocado" class="w-full h-24 object-cover" />
              <div class="px-2.5 py-1.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-center">
                <p class="text-[11px] font-semibold text-alternatives">Healthy Fats</p>
              </div>
            </div>
          </div>

          <div class="relative z-10 glass-panel rounded-xl p-5 flex items-center justify-between gap-4">
            <div class="space-y-1">
              <p class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">Scan. Confirm Allergies. Swap Smarter.</p>
              <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Isolated family health profiles, hydration tracking, and equivalent local alternatives.
              </p>
            </div>
          </div>
        </div>

        <!-- Right Side: Layered Authentication Card (45%) -->
        <div class="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-4 sm:px-8 py-8">
          <!-- Compact Mobile Header -->
          <div class="lg:hidden max-w-md w-full mx-auto mb-5 flex items-center justify-between">
            <a href="#/" class="flex items-center gap-2.5">
              <div class="w-9 h-9 rounded-md bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center">
                ${icon('leaf', 'w-5 h-5 text-light-primary dark:text-dark-primary')}
              </div>
              <span class="font-headline text-title-md">Nutri Fact Analyser</span>
            </a>
            <button type="button" id="login-theme-btn" class="w-10 h-10 rounded-full glass-panel flex items-center justify-center" aria-label="Toggle theme">
              ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-4 h-4')}
            </button>
          </div>

          <div class="w-full max-w-md mx-auto rounded-2xl glass-panel p-6 sm:p-8 shadow-ambient-lg space-y-6">
            <div class="flex items-center justify-between">
              <a href="#/" class="inline-flex items-center gap-1.5 text-body-sm font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary">
                ${icon('arrow-left', 'w-4 h-4')} Home
              </a>
              <button type="button" id="login-theme-desktop-btn" class="hidden lg:inline-flex w-9 h-9 rounded-full items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="Toggle theme">
                ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-4 h-4')}
              </button>
            </div>

            <div class="space-y-1.5">
              <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                ${mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : 'Reset password'}
              </h1>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ${
                  mode === 'login'
                    ? 'Sign in to access your family health profiles and scan history.'
                    : mode === 'register'
                    ? 'Start tracking nutrition, allergies, and hydration in seconds.'
                    : 'Password reset email delivery requires SMTP configuration in .env.'
                }
              </p>
            </div>

            <form id="auth-form" class="space-y-4">
              ${
                mode === 'register'
                  ? `<div>
                      <label for="fullName" class="block text-label-md mb-1.5">Full Name</label>
                      <div class="relative">
                        <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none">${icon('profile', 'w-4 h-4')}</span>
                        <input id="fullName" name="fullName" type="text" required autocomplete="name" placeholder="e.g. Ananya Krishnan" class="w-full min-h-[46px] pl-10 pr-4 rounded-xl text-body-md" />
                      </div>
                    </div>`
                  : ''
              }

              <div>
                <label for="email" class="block text-label-md mb-1.5">Email Address</label>
                <div class="relative">
                  <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none">${icon('mail', 'w-4 h-4')}</span>
                  <input id="email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" class="w-full min-h-[46px] pl-10 pr-4 rounded-xl text-body-md" />
                </div>
              </div>

              ${
                mode !== 'forgot'
                  ? `<div>
                      <label for="password" class="block text-label-md mb-1.5">Password</label>
                      <div class="relative">
                        <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none">${icon('shield-alert', 'w-4 h-4')}</span>
                        <input id="password" name="password" type="${showPassword ? 'text' : 'password'}" required minlength="8" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" placeholder="Minimum 8 characters" class="w-full min-h-[46px] pl-10 pr-12 rounded-xl text-body-md" />
                        <button type="button" id="toggle-pw-btn" class="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container" aria-label="${showPassword ? 'Hide password' : 'Show password'}">
                          ${icon(showPassword ? 'eye-off' : 'eye', 'w-4 h-4')}
                        </button>
                      </div>
                    </div>`
                  : ''
              }

              <div id="auth-error" role="alert" class="hidden rounded-xl bg-concern-container text-on-concern-container px-4 py-2.5 text-body-sm font-medium"></div>

              <button type="submit" id="auth-submit" class="magnetic-btn w-full min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold hover:opacity-95 transition-opacity shadow-ambient">
                ${mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Check Reset Status'}
              </button>
            </form>

            ${
              mode !== 'forgot'
                ? `<div class="space-y-3.5">
                    <div class="relative flex items-center justify-center">
                      <span class="border-t border-light-outline-variant dark:border-dark-outline-variant w-full"></span>
                      <span class="px-3 text-body-sm whitespace-nowrap shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant">or continue with</span>
                      <span class="border-t border-light-outline-variant dark:border-dark-outline-variant w-full"></span>
                    </div>
                    <div id="google-signin-container" class="flex justify-center min-h-[44px]"></div>
                  </div>`
                : ''
            }

            ${
              mode === 'login'
                ? `<div class="flex items-center justify-between text-body-sm pt-1">
                    <button type="button" data-switch="forgot" class="text-light-secondary dark:text-dark-secondary font-medium hover:underline">Forgot password?</button>
                    <button type="button" data-switch="register" class="text-light-primary dark:text-dark-primary font-semibold hover:underline">Create account</button>
                  </div>`
                : `<div class="text-center text-body-sm pt-1">
                    <button type="button" data-switch="login" class="text-light-primary dark:text-dark-primary font-semibold hover:underline">Already have an account? Sign in</button>
                  </div>`
            }

            <div class="pt-3 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-center gap-4 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              <a href="#privacy" class="hover:underline text-light-primary dark:text-dark-primary">Privacy Policy</a>
              <span aria-hidden="true">·</span>
              <a href="#terms" class="hover:underline text-light-primary dark:text-dark-primary">Terms of Service</a>
            </div>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#login-theme-btn')?.addEventListener('click', () => {
      cycleTheme();
      render();
    });
    root.querySelector('#login-theme-desktop-btn')?.addEventListener('click', () => {
      cycleTheme();
      render();
    });

    root.querySelector('#toggle-pw-btn')?.addEventListener('click', () => {
      const pwInput = root.querySelector('#password');
      showPassword = !showPassword;
      if (pwInput) pwInput.type = showPassword ? 'text' : 'password';
      const btn = root.querySelector('#toggle-pw-btn');
      if (btn) {
        btn.setAttribute('aria-label', showPassword ? 'Hide password' : 'Show password');
        btn.innerHTML = icon(showPassword ? 'eye-off' : 'eye', 'w-4 h-4');
      }
    });

    root.querySelectorAll('[data-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.switch;
        render();
      });
    });

    if (mode !== 'forgot') {
      initGoogleSignIn(root.querySelector('#google-signin-container'), navigate);
    }
    initMagneticButtons('.magnetic-btn', root);

    root.querySelector('#auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = root.querySelector('#auth-error');
      const submitBtn = root.querySelector('#auth-submit');
      errBox.classList.add('hidden');
      submitBtn.disabled = true;
      const origLabel = submitBtn.textContent;
      submitBtn.textContent = 'Please wait...';

      const form = new FormData(e.target);
      const email = String(form.get('email') || '').trim();
      const password = String(form.get('password') || '');
      const fullName = String(form.get('fullName') || '').trim();

      try {
        if (mode === 'forgot') {
          const res = await api.forgotPassword(email);
          showToast(res?.message || 'SMTP email delivery is not configured.', 'info');
          mode = 'login';
          render();
          return;
        }

        const res =
          mode === 'register'
            ? await api.register({ fullName, email, password })
            : await api.login({ email, password });

        setState({
          token: res.token,
          user: res.user,
          profiles: res.profiles || [],
          activeProfileId: res.profiles?.[0]?.id || null,
        });

        showToast(mode === 'register' ? 'Account created!' : 'Signed in successfully.', 'success');
        if (!res.profiles || res.profiles.length === 0 || !res.profiles[0].onboardingCompleted) {
          navigate('onboarding');
        } else {
          navigate('home');
        }
      } catch (err) {
        errBox.textContent = err.message || 'Authentication failed.';
        errBox.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origLabel;
      }
    });
  }

  render();
  return () => {};
}

async function initGoogleSignIn(container, navigate) {
  if (!container) return;
  container.innerHTML = `<span class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Loading Google Sign-In...</span>`;
  try {
    let clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
    if (!clientId) {
      const cfg = await api.googleConfig();
      if (cfg?.configured && cfg.clientId) clientId = cfg.clientId;
    }
    if (!clientId) {
      container.innerHTML = `<span class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Google Sign-In is not configured on this server.</span>`;
      return;
    }

    if (!window.google?.accounts?.id) {
      await new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.async = true;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
    }

    container.innerHTML = '';
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async (response) => {
        try {
          const res = await api.googleLogin(response.credential);
          setState({
            token: res.token,
            user: res.user,
            profiles: res.profiles || [],
            activeProfileId: res.profiles?.[0]?.id || null,
          });
          showToast('Signed in with Google!', 'success');
          if (!res.profiles?.length || !res.profiles[0].onboardingCompleted) {
            navigate('onboarding');
          } else {
            navigate('home');
          }
        } catch (err) {
          showToast(err.message || 'Google sign-in failed.', 'error');
        }
      },
    });
    window.google.accounts.id.renderButton(container, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      width: 320,
    });
  } catch {
    container.innerHTML = `<span class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Google Sign-In unavailable right now.</span>`;
  }
}
