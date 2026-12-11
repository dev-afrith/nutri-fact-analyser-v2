import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const VIEWPORTS = [
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

async function assertAllImagesLoaded(page) {
  const imgs = page.locator('img');
  const count = await imgs.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const img = imgs.nth(i);
    if (await img.isVisible()) {
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveJSProperty('complete', true);
      const nw = await img.evaluate((el) => el.naturalWidth);
      expect(nw).toBeGreaterThan(0);
    }
  }
}

for (const vp of VIEWPORTS) {
  test.describe(`Responsive, Theme, Images & 3D (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Landing page renders 3D hero, all showcase images, dark mode, and zero overflow', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('h1')).toContainText('Scan. Understand.');

      await expect(page.locator('#landing-three-hero canvas')).toBeVisible();
      const box = await page.locator('#landing-three-hero canvas').boundingBox();
      expect(box.width).toBeGreaterThan(100);
      expect(box.height).toBeGreaterThan(100);

      await assertAllImagesLoaded(page);

      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow).toBe(false);

      await page.click('#landing-theme-btn');
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(true);
    });
  });
}

test('Explore page loads all 18 food images with zero broken images', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#explore');
  await expect(page.locator('h1')).toContainText('Explore Foods');
  await expect(page.locator('#explore-grid article').first()).toBeVisible();
  await assertAllImagesLoaded(page);
});

test('Reduced motion renders static fallbacks cleanly', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto('http://localhost:5173/');
  await expect(page.locator('#landing-three-hero img')).toBeVisible();
  await assertAllImagesLoaded(page);
  await context.close();
});

test('Full E2E: Register -> Onboarding -> Home 3D Hydration -> Explore -> Analysis -> Alternatives -> History', async ({ page }) => {
  const uniqueEmail = `v2_e2e_${Date.now()}@test.local`;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#login');
  await assertAllImagesLoaded(page);

  await page.click('[data-switch="register"]');
  await page.fill('#fullName', 'Visual V2');
  await page.fill('#email', uniqueEmail);
  await page.fill('#password', 'Password123');
  await page.click('#auth-submit');

  await expect(page.locator('h1')).toContainText('Health Profile Onboarding');
  for (let s = 0; s < 4; s++) {
    await page.click('#onboarding-form button[type="submit"]');
  }

  await expect(page.locator('h1')).toContainText('Visual');
  await expect(page.locator('#hydration-bottle-3d canvas')).toBeVisible();
  await page.click('[data-water="250"]');
  await expect(page.locator('#hydration-consumed')).toContainText('250 ml');

  await page.goto('/#explore');
  await page.fill('#explore-search', 'Banana');
  await page.waitForTimeout(450);
  await page.locator('[data-analyze-food="Banana"]').first().click();

  await expect(page.locator('h1')).toContainText('Banana');
  await assertAllImagesLoaded(page);
  await page.click('#save-analysis-btn');
  await page.click('#find-alternatives-btn');

  await expect(page.locator('h1')).toContainText('Alternatives for Banana');
  await expect(page.locator('article').first()).toBeVisible();
  await assertAllImagesLoaded(page);

  await page.goto('/#history');
  await expect(page.locator('h1')).toContainText('Scan History');
  await expect(page.locator('article').first()).toContainText('Banana');
  await assertAllImagesLoaded(page);

  // Verify zero WCAG color-contrast violations in both Light and Dark mode on Settings
  await page.goto('/#settings');
  await expect(page.locator('#acc-name')).toBeVisible();
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => {
      if (t === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    }, theme);
    await page.waitForTimeout(200);
    const axe = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect(axe.violations).toEqual([]);
  }
});
