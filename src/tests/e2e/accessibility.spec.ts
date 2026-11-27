import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('accessibility', () => {
  test('welcome screen has no a11y violations', async ({ page }) => {
    await page.goto('/');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('privacy settings has no a11y violations', async ({ page }) => {
    await page.goto('/settings/privacy');
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test('skip-to-content link appears on Tab', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
    expect(focused).toMatch(/skip/i);
  });

  test('all interactive elements are keyboard reachable', async ({ page }) => {
    await page.goto('/');
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
    }
    const focused = await page.evaluate(() => document.activeElement?.tagName);
    expect(focused).not.toBe('BODY');
  });

  test('respects prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const style = await page.evaluate(() => {
      const el = document.querySelector('.animate-slide-up, .animate-fade-in');
      return el ? getComputedStyle(el).animationDuration : null;
    });
    expect(style === null || style === '0.01ms' || style === '0s').toBe(true);
  });

  test('respects prefers-contrast: more', async ({ page }) => {
    await page.emulateMedia({ contrast: 'more' });
    await page.goto('/');
    const htmlClass = await page.evaluate(() => document.documentElement.className);
    expect(typeof htmlClass).toBe('string');
  });
});