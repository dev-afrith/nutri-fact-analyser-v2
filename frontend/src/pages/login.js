import { icon } from '../utils/icons.js';
import { api } from '../services/api.js';
import { setState } from '../state/store.js';
import { showToast } from '../components/feedback.js';

export function renderLoginPage(root, navigate) {
  let mode = 'login'; // 'login' | 'register' | 'forgot'

  function render() {
    root.innerHTML = `
      <div class="min-h-screen flex items-center justify-center px-4 py-10 bg-light-surface dark:bg-dark-surface">
        <div class="w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 p-6 sm:p-8 shadow-ambient-lg space-y-6">
          <div class="flex items-center justify-between">
            <a href="#/" class="inline-flex items-center gap-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary">
              ${icon('arrow-left', 'w-4 h-4')} Back
            </a>
            <div class="flex items-center gap-2">
              <div class="w-8 h-8 rounded-md bg-light-primary-container dark:bg-dark-primary-container flex items-center justify-center">
                ${icon('leaf', 'w-4 h-4 text-light-primary dark:text-dark-primary')}
              </div>
              <span class="font-headline text-title-md">Nutri Fact</span>
            </div>
          </div>

          <div class="space-y-1">
            <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              ${mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : 'Reset password'}
            </h1>
            <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ${
                mode === 'login'
                  ? 'Sign in to access your family health profiles and scan history.'
                  : mode === 'register'
                  ? 'Set up your personal nutrition intelligence workspace.'
                  : 'Enter your email address to receive password reset instructions.'
              }
            </p>
          </div>

          <form id="auth-form" class="space-y-4">
            ${
              mode === 'register'
                ? `<div>
                    <label for="fullName" class="block text-label-md mb-1.5">Full Name</label>
                    <input id="fullName" name="fullName" type="text" required autocomplete="name" placeholder="e.g. Afrith" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface" />
                  </div>`
                : ''
            }

            <div>
              <label for="email" class="block text-label-md mb-1.5">Email Address</label>
              <input id="email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface" />
            </div>

            ${
              mode !== 'forgot'
                ? `<div>
                    <label for="password" class="block text-label-md mb-1.5">Password</label>
                    <input id="password" name="password" type="password" required minlength="8" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" placeholder="Minimum 8 characters" class="w-full min-h-[44px] rounded-DEFAULT border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface" />
                  </div>`
                : ''
            }

            <div id="auth-error" role="alert" class="hidden rounded-DEFAULT bg-concern-container text-on-concern-container px-4 py-2.5 text-body-sm"></div>

            <button type="submit" id="auth-submit" class="w-full min-h-[48px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-semibold hover:opacity-95 transition-opacity">
              ${mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
            </button>
          </form>

          ${
            mode !== 'forgot'
              ? `<div class="space-y-3">
                  <div class="relative flex items-center justify-center">
                    <span class="border-t border-light-outline-variant dark:border-dark-outline-variant w-full"></span>
                    <span class="px-3 text-body-sm text-light-outline bg-light-surface-container-lowest dark:bg-dark-surface-container-low">or</span>
                    <span class="border-t border-light-outline-variant dark:border-dark-outline-variant w-full"></span>
                  </div>
                  <div id="google-signin-container" class="flex justify-center min-h-[44px]"></div>
                </div>`
              : ''
          }

          ${
            mode === 'login'
              ? `<div class="flex items-center justify-between text-body-sm">
                  <button type="button" data-switch="forgot" class="text-light-secondary dark:text-dark-secondary hover:underline">Forgot password?</button>
                  <button type="button" data-switch="register" class="text-light-primary dark:text-dark-primary font-semibold hover:underline">Create account</button>
                </div>`
              : `<div class="text-center text-body-sm">
                  <button type="button" data-switch="login" class="text-light-primary dark:text-dark-primary font-semibold hover:underline">Already have an account? Sign in</button>
                </div>`
          }
        </div>
      </div>
    `;

    root.querySelectorAll('[data-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.switch;
        render();
      });
    });

    if (mode !== 'forgot') {
      initGoogleSignIn(root.querySelector('#google-signin-container'), navigate);
    }

    root.querySelector('#auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = root.querySelector('#auth-error');
      const submitBtn = root.querySelector('#auth-submit');
      errBox.classList.add('hidden');
      submitBtn.disabled = true;

      const form = new FormData(e.target);
      const email = String(form.get('email') || '').trim();
      const password = String(form.get('password') || '');
      const fullName = String(form.get('fullName') || '').trim();

      try {
        if (mode === 'forgot') {
          const res = await api.forgotPassword(email);
          showToast(res?.message || 'If an account exists, reset instructions were sent.', 'info');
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
      }
    });
  }

  render();
  return () => {};
}

async function initGoogleSignIn(container, navigate) {
  if (!container) return;
  try {
    const cfg = await api.googleConfig();
    if (!cfg?.configured || !cfg.clientId) return;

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

    window.google.accounts.id.initialize({
      client_id: cfg.clientId,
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
    // Google Sign-In unavailable or offline
  }
}
