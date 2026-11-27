import { expect, test } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { generateRetailMessy } from '../fixtures/generate';

test.describe('privacy — no data egress', () => {
  test('upload flow makes no external network requests', async ({ page }, testInfo) => {
    const filePath = path.join(testInfo.outputPath(), 'retail.xlsx');
    writeFileSync(filePath, generateRetailMessy());

    const external: string[] = [];
    page.on('request', (req) => {
      try {
        const url = new URL(req.url());
        if (
          !['localhost', '127.0.0.1'].includes(url.hostname) &&
          !['data:', 'blob:'].includes(url.protocol)
        ) {
          external.push(req.url());
        }
      } catch {
        // ignore
      }
    });

    await page.goto('/');
    await page.getByRole('radio', { name: /retail sales/i }).click();
    await page.getByRole('button', { name: /^continue$/i }).click();
    await page.locator('input[type="file"]').setInputFiles(filePath);
    await page.getByRole('button', { name: /^continue$/i }).click();
    await page.waitForTimeout(3000);

    expect(external).toEqual([]);
  });

  test('CSP blocks fetch to external origin', async ({ page }) => {
    await page.goto('/');
    const blocked = await page.evaluate(async () => {
      try {
        await fetch('https://example.com/test', { mode: 'no-cors' });
        return false;
      } catch {
        return true;
      }
    });
    expect(blocked).toBe(true);
  });

  test('privacy settings can clear session', async ({ page }) => {
    await page.goto('/settings/privacy');
    await expect(page.getByRole('heading', { name: /privacy/i })).toBeVisible();
    await page.getByRole('button', { name: /clear session/i }).click();
    await page.waitForTimeout(500);
    expect(page.url()).toMatch(/\/$/);
  });

  test('delete all shows confirmation dialog', async ({ page }) => {
    await page.goto('/settings/privacy');
    await page.getByRole('button', { name: /delete all/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog').getByText(/cannot be undone/i)).toBeVisible();
  });

  test('privacy.html loads without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    const response = await page.goto('/privacy.html');
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText(/never leave/i);
    await ctx.close();
  });

  test('security.html loads without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    const response = await page.goto('/security.html');
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText(/security model/i);
    await ctx.close();
  });
});
