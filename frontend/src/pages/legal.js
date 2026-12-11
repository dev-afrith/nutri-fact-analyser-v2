import { brandLogo } from '../components/ui.js';
import { icon } from '../utils/icons.js';
import { cycleTheme, resolveEffectiveTheme, getThemePreference } from '../utils/theme.js';

function renderLegalShell(root, { title, updated, activeDoc, sections, rerender }) {
  const effectiveTheme = resolveEffectiveTheme(getThemePreference());

  root.innerHTML = `
    <div class="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface botanical-mesh page-enter flex flex-col">
      <header class="sticky top-0 z-30 backdrop-blur-md bg-light-surface/85 dark:bg-dark-surface/85 border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <a href="#/" class="flex items-center gap-3">
            ${brandLogo('w-9 h-9')}
            <span class="font-headline text-title-md font-semibold tracking-tight">Nutri Fact Analyser</span>
          </a>
          <div class="flex items-center gap-2.5">
            <button type="button" id="legal-theme-btn" class="w-10 h-10 rounded-full flex items-center justify-center hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container" aria-label="Toggle theme">
              ${icon(effectiveTheme === 'dark' ? 'sun' : 'moon', 'w-5 h-5')}
            </button>
            <a href="#login" class="min-h-[40px] inline-flex items-center px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-label-md font-semibold hover:opacity-95">
              Sign In
            </a>
          </div>
        </div>
      </header>

      <main id="main-content" class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-2 text-label-sm">
            <a href="#/" class="text-light-primary dark:text-dark-primary hover:underline inline-flex items-center gap-1">${icon('arrow-left', 'w-3.5 h-3.5')} Back to Home</a>
            <span class="text-light-outline">·</span>
            <a href="#privacy" class="${activeDoc === 'privacy' ? 'font-semibold text-light-on-surface dark:text-dark-on-surface' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline'}">Privacy Policy</a>
            <span class="text-light-outline">·</span>
            <a href="#terms" class="${activeDoc === 'terms' ? 'font-semibold text-light-on-surface dark:text-dark-on-surface' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:underline'}">Terms of Service</a>
          </div>
          <h1 class="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">${title}</h1>
          <p class="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Last updated: ${updated}</p>
        </div>

        <div class="rounded-xl bg-moderation-container/75 dark:bg-amber-950/45 border border-moderation/25 p-4 flex items-start gap-3">
          <span class="text-moderation shrink-0 mt-0.5">${icon('alert', 'w-5 h-5')}</span>
          <p class="text-body-sm text-on-moderation-container dark:text-amber-100">
            <strong>Educational Notice:</strong> Nutri Fact Analyser provides informational nutrition breakdowns and educational suitability cues only. It does not diagnose, treat, or guarantee medical safety for allergies or health conditions.
          </p>
        </div>

        <div class="space-y-5">
          ${sections
            .map(
              (s) => `
            <section class="rounded-xl glass-panel p-6 shadow-ambient space-y-2.5">
              <h2 class="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">${s.heading}</h2>
              <div class="text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant space-y-2 leading-relaxed">${s.body}</div>
            </section>`
            )
            .join('')}
        </div>
      </main>

      <footer class="border-t border-light-outline-variant/50 dark:border-dark-outline-variant/50 py-6 px-4 text-center text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <div class="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Nutri Fact Analyser — Botanical Precision Nutrition Intelligence</span>
          <div class="flex items-center gap-4">
            <a href="#privacy" class="hover:underline text-light-primary dark:text-dark-primary">Privacy Policy</a>
            <a href="#terms" class="hover:underline text-light-primary dark:text-dark-primary">Terms of Service</a>
            <a href="#login" class="hover:underline">Sign In</a>
          </div>
        </div>
      </footer>
    </div>
  `;

  root.querySelector('#legal-theme-btn')?.addEventListener('click', () => {
    cycleTheme();
    rerender(root);
  });

  return () => {};
}

export function renderPrivacyPage(root) {
  return renderLegalShell(root, {
    title: 'Privacy Policy',
    updated: 'December 11, 2026',
    activeDoc: 'privacy',
    rerender: renderPrivacyPage,
    sections: [
      {
        heading: '1. Google Authentication & Account Information',
        body: `<p>When you sign in with Google, Nutri Fact Analyser receives only your verified Google ID token (name, email address, and profile verification status) via Google Identity Services. We do not request access to your Gmail, Google Drive, Contacts, or other Google Workspace data.</p>
               <p>If you register with email and password, your password is hashed using BCrypt before storage.</p>`,
      },
      {
        heading: '2. Personal & Family Health Profiles',
        body: `<p>To calculate BMI, estimated daily energy targets, and personalized food suitability, you may optionally enter age, height, weight, activity level, dietary preferences, health conditions, and food allergies for yourself or family profiles.</p>
               <p>These details are stored in our MySQL database solely to power your nutrition dashboard, suitability checks, hydration tracker, and alternative recommendations.</p>`,
      },
      {
        heading: '3. Food Images & Scan Records',
        body: `<p>Photos captured with your camera, uploaded from your device, or fetched from submitted image URLs are stored privately in our database linked to your profile so your scan history remains available across sessions.</p>
               <p>User-submitted food images are never published to public feeds, sold, or used for advertising.</p>`,
      },
      {
        heading: '4. Third-Party APIs & External Services',
        body: `<p>Depending on the action you initiate, relevant request data is sent to:</p>
               <ul class="list-disc pl-5 space-y-1">
                 <li><strong>Google Gemini AI (Backend-only):</strong> Compressed food images for food identification.</li>
                 <li><strong>USDA FoodData Central & Open Food Facts:</strong> Food names or barcodes to retrieve verified nutritional composition.</li>
                 <li><strong>Wikimedia Commons:</strong> Public food names to fetch verified reference photographs where available.</li>
               </ul>`,
      },
      {
        heading: '5. Data Retention & Deletion',
        body: `<p>Your profile, hydration logs, and scan history are retained only while your account is active. You can delete individual scan records from History or update/remove profile data in Profile & Settings at any time. To request complete account deletion, contact us using the details below.</p>`,
      },
      {
        heading: '6. Contact & Medical Disclaimer',
        body: `<p>Nutri Fact Analyser is an educational nutrition analysis demo. It does not provide medical advice or guarantee allergen safety.</p>
               <p>Questions or deletion requests: <a href="mailto:dev.afrith@users.noreply.github.com" class="text-light-primary dark:text-dark-primary underline">dev.afrith@users.noreply.github.com</a> · Project repository: <a href="https://github.com/dev-afrith/nutri-fact-analyser-v2" target="_blank" rel="noopener noreferrer" class="text-light-primary dark:text-dark-primary underline">github.com/dev-afrith/nutri-fact-analyser-v2</a>.</p>`,
      },
    ],
  });
}

export function renderTermsPage(root) {
  return renderLegalShell(root, {
    title: 'Terms of Service',
    updated: 'December 11, 2026',
    activeDoc: 'terms',
    rerender: renderTermsPage,
    sections: [
      {
        heading: '1. Educational Purpose & Medical Disclaimer',
        body: `<p>Nutri Fact Analyser is provided strictly for educational and informational purposes. Nutritional breakdowns, health scores, and suitability indicators (Suitable, Consume in Moderation, Avoid, Insufficient Information) are not a substitute for professional medical advice, diagnosis, or clinical dietary guidance.</p>
               <p>Never assume that the absence of a reported allergy or warning guarantees medical safety—always verify packaged ingredient labels directly.</p>`,
      },
      {
        heading: '2. Data Accuracy & Third-Party Sources',
        body: `<p>Nutritional data is sourced from USDA FoodData Central, Open Food Facts, user-confirmed OCR, and Gemini AI estimates. Each result displays its data source, and missing nutrients are shown as unknown or unavailable rather than estimated as zero.</p>`,
      },
      {
        heading: '3. Accounts & Acceptable Use',
        body: `<p>You may access the public demo via Google Sign-In or email registration. You agree not to abuse automated scanning endpoints, upload unlawful content, or attempt unauthorized access to other users' scan records or profiles.</p>`,
      },
      {
        heading: '4. Service Availability & Data Removal',
        body: `<p>This application is hosted on free-tier cloud infrastructure as a public demonstration. We may reset demo data or update features without prior notice. You may delete your scan records or request account removal at any time.</p>`,
      },
      {
        heading: '5. Contact',
        body: `<p>For support or legal inquiries, contact <a href="mailto:dev.afrith@users.noreply.github.com" class="text-light-primary dark:text-dark-primary underline">dev.afrith@users.noreply.github.com</a> or open an issue at <a href="https://github.com/dev-afrith/nutri-fact-analyser-v2" target="_blank" rel="noopener noreferrer" class="text-light-primary dark:text-dark-primary underline">github.com/dev-afrith/nutri-fact-analyser-v2</a>.</p>`,
      },
    ],
  });
}
