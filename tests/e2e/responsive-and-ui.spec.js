import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

for (const vp of VIEWPORTS) {
  test.describe(`Responsive, Theme & 3D Checks (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Landing page renders 3D hero, dark mode, and zero horizontal overflow', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('h1')).toContainText('Scan. Understand.');

      // Three.js canvas or static fallback mounted
      await expect(page.locator('#landing-three-hero')).toBeVisible();
      await page.waitForTimeout(400);
      const hasCanvasOrFallback = await page.locator('#landing-three-hero canvas, #landing-three-hero svg').count();
      expect(hasCanvasOrFallback).toBeGreaterThan(0);

      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow).toBe(false);

      await page.click('#landing-theme-btn');
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(true);
    });

    test('Login page renders Google Sign-In container and accessible form', async ({ page }) => {
      await page.goto('/#login');
      await expect(page.locator('#email')).toHaveAttribute('autocomplete', 'email');
      await expect(page.locator('#password')).toHaveAttribute('autocomplete', 'current-password');
      await expect(page.locator('#google-signin-container')).toBeVisible();

      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow).toBe(false);
    });
  });
}

test('Full E2E: Register -> Onboarding -> Home Hydration -> Explore -> Analysis -> Alternatives -> History', async ({ page }) => {
  const uniqueEmail = `e2e_${Date.now()}@test.local`;
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#login');

  // Switch to register
  await page.click('[data-switch="register"]');
  await page.fill('#fullName', 'E2E User');
  await page.fill('#email', uniqueEmail);
  await page.fill('#password', 'Password123');
  await page.click('#auth-submit');

  // Onboarding Step 1 -> 2 -> 3 -> 4
  await expect(page.locator('h1')).toContainText('Health Profile Onboarding');
  await page.click('#onboarding-form button[type="submit"]');
  await page.click('#onboarding-form button[type="submit"]');
  await page.click('#onboarding-form button[type="submit"]');
  await page.click('#onboarding-form button[type="submit"]');

  // Home page
  await expect(page.locator('h1')).toContainText('E2E');
  await expect(page.locator('#hydration-bottle-3d')).toBeVisible();
  await page.click('[data-water="250"]');
  await expect(page.locator('#hydration-consumed')).toContainText('250 ml');

  // Explore -> Banana -> Analysis
  await page.goto('/#explore');
  await expect(page.locator('h1')).toContainText('Explore Foods');
  await page.fill('#explore-search', 'Banana');
  await page.waitForTimeout(500);
  await page.locator('[data-analyze-food="Banana"]').first().click();

  // Analysis page -> Allergy -> Save -> Alternatives
  await expect(page.locator('h1')).toContainText('Banana');
  await page.click('#save-analysis-btn');
  await page.click('#find-alternatives-btn');

  // Alternatives page
  await expect(page.locator('h1')).toContainText('Alternatives for Banana');
  await expect(page.locator('article').first()).toBeVisible();

  // History page
  await page.goto('/#history');
  await expect(page.locator('h1')).toContainText('Scan History');
  await expect(page.locator('article').first()).toContainText('Banana');
});
