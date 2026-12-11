import { icon } from '../utils/icons.js';
import { mountLandingHero } from '../three/landingHero.js';
import { animateStaggerCards } from '../animations/motion.js';
import { cycleTheme, resolveEffectiveTheme, getThemePreference } from '../utils/theme.js';
import { getState } from '../state/store.js';

export function renderLandingPage(root) {
  let cleanupThree = () => {};
  const effectiveTheme = resolveEffectiveTheme(getThemePreference());
  const { token } = getState();

  root.innerHTML = `
    <div class="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header class="sticky top-0 z-30 backdrop-blur-md bg-light-surface/85 dark:bg-dark-surface/85 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#/" class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-md bg-gradient-to-br from-light-primary-container via-light-secondary-container to-light-tertiary-container dark:from-dark-primary-container dark:via-dark-secondary-container dark:to-dark-tertiary-container flex items-center justify-center border border-light-outline-variant/40">
              ${icon('leaf', 'w-5 h-5 text-light-primary dark:text-dark-primary')}
            </div>
            <span class="font-headline text-title-md">Nutri Fact Analyser</span>
          </a>
          <div class="flex items-center gap-3">
            <button type="button" id="landing-theme-btn" class="w-11 h-11 rounded-full flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="Toggle theme">
              ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-5 h-5')}
            </button>
            <a href="#${token ? 'home' : 'login'}" class="min-h-[44px] inline-flex items-center px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg hover:opacity-95">
              ${token ? 'Open App' : 'Sign In'}
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-16">
        <!-- Hero -->
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div class="space-y-6">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container text-label-md">
              ${icon('sparkles', 'w-4 h-4')}
              Botanical Precision Nutrition Intelligence
            </span>
            <h1 class="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface">
              Scan. Understand.<br />
              <span class="text-light-primary dark:text-dark-primary">Eat Better for Your Profile.</span>
            </h1>
            <p class="text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
              Identify natural foods, cooked Indian meals, and packaged products. Confirm allergies, evaluate health suitability, and discover comparable local alternatives.
            </p>
            <div class="flex flex-wrap items-center gap-4">
              <a href="#${token ? 'scanner' : 'login'}" class="min-h-[48px] inline-flex items-center gap-2 px-7 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg shadow-ambient-lg hover:opacity-95">
                ${icon('camera', 'w-5 h-5')}
                ${token ? 'Scan Food Now' : 'Get Started Free'}
              </a>
              <a href="#explore" class="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
                ${icon('explore', 'w-5 h-5 text-alternatives')}
                Explore Foods
              </a>
            </div>
            <p class="text-body-sm text-light-outline dark:text-dark-outline">
              Educational nutrition guidance only — not a substitute for professional medical advice.
            </p>
          </div>

          <div class="relative rounded-xl bg-light-surface-container-low/70 dark:bg-dark-surface-container-low/70 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-4 shadow-ambient">
            <div id="landing-three-hero" class="w-full h-[320px] sm:h-[380px]"></div>
          </div>
        </section>

        <!-- Feature Bento -->
        <section aria-labelledby="features-heading" class="space-y-6">
          <h2 id="features-heading" class="font-headline text-headline-lg text-center">Precision Tools for Everyday Eating</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article class="landing-card rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-ambient space-y-3">
              <div class="w-11 h-11 rounded-md bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-tertiary dark:text-dark-tertiary flex items-center justify-center">
                ${icon('scan', 'w-5 h-5')}
              </div>
              <h3 class="font-headline text-headline-sm">9-Mode Food Scanner</h3>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Live camera, image upload, URL fetch, barcode lookup, nutrition label OCR, and multi-food plate recognition.
              </p>
            </article>

            <article class="landing-card rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-ambient space-y-3">
              <div class="w-11 h-11 rounded-md bg-concern-container text-concern flex items-center justify-center">
                ${icon('shield-alert', 'w-5 h-5')}
              </div>
              <h3 class="font-headline text-headline-sm">Allergy & Suitability Checks</h3>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Contextual allergy confirmation and deterministic suitability rules tailored to each family member's health profile.
              </p>
            </article>

            <article class="landing-card rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-6 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 shadow-ambient space-y-3">
              <div class="w-11 h-11 rounded-md bg-alternatives-container text-alternatives flex items-center justify-center">
                ${icon('swap', 'w-5 h-5')}
              </div>
              <h3 class="font-headline text-headline-sm">Comparable Alternatives</h3>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Discover equivalent-serving swaps prioritizing local Indian and Tamil Nadu foods when an item conflicts with your profile.
              </p>
            </article>
          </div>
        </section>
      </main>
    </div>
  `;

  root.querySelector('#landing-theme-btn')?.addEventListener('click', () => {
    cycleTheme();
    renderLandingPage(root);
  });

  animateStaggerCards('.landing-card', root);
  mountLandingHero(root.querySelector('#landing-three-hero')).then((fn) => {
    cleanupThree = fn;
  });

  return () => cleanupThree();
}
