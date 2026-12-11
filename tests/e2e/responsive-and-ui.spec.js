import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1440', width: 1440, height: 900 },
];

for (const vp of VIEWPORTS) {
  test.describe(`Responsive & Theme Checks (${vp.name})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Landing page renders without horizontal overflow and supports dark mode', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('h1')).toContainText('Scan. Understand.');

      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow).toBe(false);

      // Toggle dark mode
      await page.click('#landing-theme-btn');
      const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      expect(isDark).toBe(true);
    });

    test('Login page has accessible form and autocomplete attributes', async ({ page }) => {
      await page.goto('/#login');
      await expect(page.locator('#email')).toHaveAttribute('autocomplete', 'email');
      await expect(page.locator('#password')).toHaveAttribute('autocomplete', 'current-password');

      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow).toBe(false);
    });
  });
}
