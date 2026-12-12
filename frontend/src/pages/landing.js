import { icon } from '../utils/icons.js';
import { cycleTheme, resolveEffectiveTheme, getThemePreference } from '../utils/theme.js';
import { getState } from '../state/store.js';
import { foodImageWithFallback, brandLogo } from '../components/ui.js';
import { initScrollReveal } from '../animations/motion.js';

const SHOWCASE = [
  { name: 'Idli (Steamed)', kcal: '146 kcal / 100 g', note: 'Breakfast' },
  { name: 'Guava', kcal: '68 kcal / 100 g', note: 'Fruit' },
  { name: 'Masala Dosa', kcal: '206 kcal / 100 g', note: 'Cooked meal' },
  { name: 'Curd', kcal: '61 kcal / 100 g', note: 'Dairy' },
];

const STEPS = [
  { n: '01', title: 'Photograph the food', body: 'A plate, a packet, or the nutrition panel on the back.' },
  { n: '02', title: 'Check the portion', body: 'Adjust grams or pieces before anything is calculated.' },
  { n: '03', title: 'See what it means for you', body: 'Calories and macros against your profile, your allergies, your conditions.' },
];

export function renderLandingPage(root) {
  const effectiveTheme = resolveEffectiveTheme(getThemePreference());
  const { token } = getState();

  root.innerHTML = `
    <div class="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface page-enter">
      <header class="sticky top-0 z-30 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div class="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#/" class="flex items-center gap-3">
            ${brandLogo('w-9 h-9')}
            <span class="font-title text-title-md font-semibold tracking-tight">Nutri Fact Analyser</span>
          </a>
          <div class="flex items-center gap-1 sm:gap-2">
            <button type="button" id="landing-theme-btn" class="w-10 h-10 rounded-full flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="${effectiveTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}">
              ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-5 h-5')}
            </button>
            <a href="#${token ? 'home' : 'login'}" class="min-h-[40px] inline-flex items-center px-4 rounded-full text-label-lg font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
              ${token ? 'Open app' : 'Sign in'}
            </a>
            <a href="#${token ? 'scanner' : 'login'}" class="min-h-[40px] inline-flex items-center px-5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-medium">
              ${token ? 'Scan a meal' : 'Get started'}
            </a>
          </div>
        </div>
      </header>

      <main id="main-content">
        <!-- Hero -->
        <section class="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div class="lg:col-span-6">
            <p class="text-label-md uppercase tracking-[0.14em] text-light-on-surface-variant dark:text-dark-on-surface-variant">Nutrition, without the guesswork</p>
            <h1 class="mt-5 font-display text-display-lg-mobile sm:text-display-lg text-balance">
              Know what is on your plate, and whether it suits you.
            </h1>
            <p class="mt-6 text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-xl">
              Scan an Indian meal, a fruit, or a packaged product. Get calories, macros and an allergy check against your family's health profiles — plus a local swap when something does not fit.
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-3">
              <a href="#${token ? 'scanner' : 'login'}" class="min-h-[48px] inline-flex items-center gap-2 px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-medium">
                ${icon('camera', 'w-4 h-4')} Start with a photo
              </a>
              <a href="#explore" class="min-h-[48px] inline-flex items-center gap-2 px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-lg font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
                Browse foods
              </a>
            </div>
            <p class="mt-6 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Educational guidance only. Not medical advice.
            </p>
          </div>

          <div class="lg:col-span-6">
            <figure class="rounded-lg overflow-hidden bg-light-surface-container dark:bg-dark-surface-container">
              <div class="aspect-[4/3] sm:aspect-[5/4]">
                ${foodImageWithFallback('/images/foods/idli.jpg', 'Idli with sambar and chutney on a steel plate', 'w-full h-full object-cover', true)}
              </div>
              <figcaption class="flex items-center justify-between gap-3 px-4 py-3 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant border-t border-light-outline-variant dark:border-dark-outline-variant">
                <span>Idli with sambar · 2 pieces</span>
                <span class="font-mono tabular-nums">175 kcal</span>
              </figcaption>
            </figure>
          </div>
        </section>

        <!-- What a scan gives you -->
        <section aria-labelledby="features-heading" class="border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div class="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <h2 id="features-heading" class="font-headline text-headline-lg max-w-2xl">Three things every scan answers.</h2>
            <div class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
              ${[
                ['What is in it', 'Calories, protein, carbohydrate, fat, fibre and the micronutrients the food actually reports. Nothing is invented to fill a gap.'],
                ['Whether it suits you', 'Checked against the allergies and conditions on each family profile — and it tells you which one caused the verdict.'],
                ['What to eat instead', 'When a food does not fit, a same-portion alternative from Indian kitchens: ragi for white rice, guava for apple.'],
              ]
                .map(
                  ([title, body]) => `
                <div class="border-t border-light-outline-variant dark:border-dark-outline-variant pt-5">
                  <h3 class="font-title text-title-md font-semibold">${title}</h3>
                  <p class="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${body}</p>
                </div>`
                )
                .join('')}
            </div>
          </div>
        </section>

        <!-- Foods -->
        <section aria-labelledby="foods-heading" class="border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div class="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <div class="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="foods-heading" class="font-headline text-headline-lg">A catalogue, not a sample.</h2>
                <p class="mt-2 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">South Indian staples, everyday produce, and packaged products sold here.</p>
              </div>
              <a href="#explore" class="text-label-lg font-medium underline underline-offset-4 decoration-light-outline-variant hover:decoration-light-primary">See everything</a>
            </div>

            <div class="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-8">
              ${SHOWCASE.map(
                (item) => `
                <a href="#explore?q=${encodeURIComponent(item.name.split(' ')[0])}" class="group block">
                  <div class="aspect-[4/5] overflow-hidden rounded-md bg-light-surface-container dark:bg-dark-surface-container">
                    ${foodImageWithFallback('', item.name, 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]', false)}
                  </div>
                  <div class="mt-3 flex items-baseline justify-between gap-2">
                    <h3 class="font-title text-title-md font-medium">${item.name}</h3>
                    <span class="font-mono text-label-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">${item.kcal.replace(' / 100 g', '')}</span>
                  </div>
                  <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">${item.note}</p>
                </a>`
              ).join('')}
            </div>

            <p class="mt-8 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Nutrition from our food database and USDA FoodData Central. Packaged products use the values printed on the label.
            </p>
          </div>
        </section>

        <!-- How it works -->
        <section aria-labelledby="steps-heading" class="border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div class="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
            <h2 id="steps-heading" class="font-headline text-headline-lg">How a scan works.</h2>
            <ol class="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
              ${STEPS.map(
                (step) => `
                <li>
                  <span class="font-mono text-label-md tabular-nums text-light-outline dark:text-dark-outline">${step.n}</span>
                  <h3 class="mt-2 font-title text-title-md font-semibold">${step.title}</h3>
                  <p class="mt-1.5 text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">${step.body}</p>
                </li>`
              ).join('')}
            </ol>
          </div>
        </section>

        <!-- Closing -->
        <section class="border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div class="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
            <h2 class="font-display text-headline-lg sm:text-display-lg max-w-3xl">Start with one meal. You will know more by dinner.</h2>
            <div class="mt-8 flex flex-wrap gap-3">
              <a href="#${token ? 'scanner' : 'login'}" class="min-h-[48px] inline-flex items-center gap-2 px-6 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-lg font-medium">
                ${token ? 'Scan a meal' : 'Create your profile'}
              </a>
              <a href="#explore" class="min-h-[48px] inline-flex items-center px-5 rounded-full border border-light-outline-variant dark:border-dark-outline-variant text-label-lg font-medium hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container">
                Browse the catalogue
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer class="border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div class="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span>Nutri Fact Analyser · Educational guidance only, not medical advice.</span>
          <div class="flex items-center gap-5">
            <a href="#privacy" class="hover:underline">Privacy</a>
            <a href="#terms" class="hover:underline">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  `;

  root.querySelector('#landing-theme-btn')?.addEventListener('click', () => {
    cycleTheme();
    renderLandingPage(root);
  });

  initScrollReveal('.reveal-card', root);

  return () => {};
}
