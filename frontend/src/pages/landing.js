import { icon } from '../utils/icons.js';
import { mountLandingHero } from '../three/landingHero.js';
import { animateStaggerCards, initCardTilt, initMagneticButtons, initScrollReveal } from '../animations/motion.js';
import { cycleTheme, resolveEffectiveTheme, getThemePreference } from '../utils/theme.js';
import { getState } from '../state/store.js';
import { foodImageWithFallback, brandLogo } from '../components/ui.js';

export function renderLandingPage(root) {
  let cleanupThree = () => {};
  const effectiveTheme = resolveEffectiveTheme(getThemePreference());
  const { token } = getState();

  root.innerHTML = `
    <div class="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface botanical-mesh page-enter">
      <header class="sticky top-0 z-30 backdrop-blur-md bg-light-surface/80 dark:bg-dark-surface/80 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a href="#/" class="flex items-center gap-3">
            ${brandLogo('w-10 h-10')}
            <span class="font-headline text-title-md font-semibold tracking-tight">Nutri Fact Analyser</span>
          </a>
          <div class="flex items-center gap-3">
            <button type="button" id="landing-theme-btn" class="w-11 h-11 rounded-full flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="Toggle theme">
              ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-5 h-5')}
            </button>
            <a href="#${token ? 'home' : 'login'}" class="magnetic-btn min-h-[44px] inline-flex items-center px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg hover:opacity-95 shadow-ambient">
              ${token ? 'Open App' : 'Sign In'}
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 space-y-20">
        <!-- Hero -->
        <section class="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div class="space-y-6">
            <span class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel text-light-on-primary-container dark:text-dark-on-primary-container text-label-md shadow-sm">
              ${icon('sparkles', 'w-4 h-4 text-light-tertiary dark:text-dark-tertiary')}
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
              <a href="#${token ? 'scanner' : 'login'}" class="magnetic-btn min-h-[48px] inline-flex items-center gap-2 px-7 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg shadow-ambient-lg hover:opacity-95">
                ${icon('camera', 'w-5 h-5')}
                ${token ? 'Scan Food Now' : 'Get Started Free'}
              </a>
              <a href="#explore" class="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 rounded-full glass-panel text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
                ${icon('explore', 'w-5 h-5 text-alternatives')}
                Explore Foods
              </a>
            </div>
            <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Educational nutrition guidance only — not a substitute for professional medical advice.
            </p>
          </div>

          <div class="relative rounded-xl glass-panel p-4 shadow-ambient-lg">
            <div id="landing-three-hero" class="w-full h-[320px] sm:h-[400px]"></div>
            <div class="hidden sm:flex items-center justify-between px-4 py-2.5 mt-2 rounded-lg bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 text-body-sm">
              <span class="inline-flex items-center gap-1.5 font-medium">${icon('sparkles', 'w-4 h-4 text-light-primary dark:text-dark-primary')} Interactive 3D Botanical Stage</span>
              <span class="font-mono text-label-sm text-light-outline">Move pointer to explore depth</span>
            </div>
          </div>
        </section>

        <!-- Photographic Food Intelligence Strip -->
        <section aria-labelledby="showcase-heading" class="space-y-6">
          <div class="flex items-end justify-between gap-4">
            <div>
              <h2 id="showcase-heading" class="font-headline text-headline-lg">Real Foods. Verified Composition.</h2>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">From global produce to South Indian & Tamil Nadu staples.</p>
            </div>
            <a href="#explore" class="text-label-lg text-light-primary dark:text-dark-primary hover:underline shrink-0">Browse All →</a>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
            ${[
              { name: 'Idli (Steamed)', tag: 'Tamil Nadu Staple', kcal: '146 kcal/100g' },
              { name: 'Guava', tag: 'High Vitamin C', kcal: '68 kcal/100g' },
              { name: 'Masala Dosa', tag: 'Cooked Meal', kcal: '206 kcal/100g' },
              { name: 'Avocado', tag: 'Healthy Fats', kcal: '160 kcal/100g' },
            ]
              .map(
                (item) => `
              <article class="tilt-card reveal-card group rounded-xl glass-panel overflow-hidden shadow-ambient">
                <div class="aspect-[4/3] overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
                  ${foodImageWithFallback('', item.name, 'w-full h-full object-cover group-hover:scale-105', true)}
                </div>
                <div class="p-3.5">
                  <p class="text-label-sm text-alternatives font-semibold">${item.tag}</p>
                  <h3 class="font-headline text-title-md truncate">${item.name}</h3>
                  <p class="font-mono text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">${item.kcal}</p>
                </div>
              </article>`
              )
              .join('')}
          </div>
        </section>

        <!-- Feature Bento -->
        <section aria-labelledby="features-heading" class="space-y-6">
          <h2 id="features-heading" class="font-headline text-headline-lg text-center">Precision Tools for Everyday Eating</h2>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article class="landing-card tilt-card reveal-card rounded-xl glass-panel p-6 shadow-ambient space-y-3">
              <div class="w-11 h-11 rounded-md bg-light-tertiary-container dark:bg-dark-tertiary-container text-light-tertiary dark:text-dark-tertiary flex items-center justify-center">
                ${icon('scan', 'w-5 h-5')}
              </div>
              <h3 class="font-headline text-headline-sm">Six ways to scan</h3>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                A plate, a label, a barcode, a photo from your gallery, an image link, or a search by name — you confirm the food before anything is analysed.
              </p>
            </article>

            <article class="landing-card tilt-card reveal-card rounded-xl glass-panel p-6 shadow-ambient space-y-3">
              <div class="w-11 h-11 rounded-md bg-concern-container text-concern flex items-center justify-center">
                ${icon('shield-alert', 'w-5 h-5')}
              </div>
              <h3 class="font-headline text-headline-sm">Allergy & Suitability Checks</h3>
              <p class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Contextual allergy confirmation and deterministic suitability rules tailored to each family member's health profile.
              </p>
            </article>

            <article class="landing-card tilt-card reveal-card rounded-xl glass-panel p-6 shadow-ambient space-y-3">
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

      <footer class="border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50 py-6 px-4 sm:px-6 lg:px-8 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <div class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Nutri Fact Analyser — Educational nutrition intelligence only.</span>
          <div class="flex items-center gap-5">
            <a href="#privacy" class="hover:underline text-light-primary dark:text-dark-primary">Privacy Policy</a>
            <a href="#terms" class="hover:underline text-light-primary dark:text-dark-primary">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  `;

  root.querySelector('#landing-theme-btn')?.addEventListener('click', () => {
    cycleTheme();
    renderLandingPage(root);
  });

  animateStaggerCards('.landing-card', root);
  initScrollReveal('.reveal-card', root);
  initCardTilt('.tilt-card', root);
  initMagneticButtons('.magnetic-btn', root);
  mountLandingHero(root.querySelector('#landing-three-hero')).then((fn) => {
    cleanupThree = fn;
  });

  return () => cleanupThree();
}
