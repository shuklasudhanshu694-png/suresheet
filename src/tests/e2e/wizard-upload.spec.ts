import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { generateRetailMessy } from '../fixtures/generate';

test.describe('Wizard — Week 1 milestone', () => {
  test('upload → confirm structure → confirm contract', async ({ page }, testInfo) => {
    const fixtureDir = testInfo.outputPath();
    const fixturePath = path.join(fixtureDir, 'retail_messy.xlsx');
    writeFileSync(fixturePath, generateRetailMessy());

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /welcome to sheetsure/i })).toBeVisible();

    // Pick "Retail Sales" preset
    await page.getByRole('radio', { name: /retail sales/i }).click();
    await page.getByRole('button', { name: /continue/i }).click();

    // Upload screen
    await expect(page.getByRole('heading', { name: /upload a file/i })).toBeVisible();
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(fixturePath);

    await page.getByRole('button', { name: /^continue$/i }).click();

    // Structure screen — header row 3 should be suggested
    await expect(page.getByRole('heading', { name: /confirm the structure/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/suggested: row 3/i)).toBeVisible();

    await page.getByRole('button', { name: /^continue$/i }).click();

    // Columns screen — role confirmation
    await expect(page.getByRole('heading', { name: /confirm columns/i })).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/i think these are your columns/i)).toBeVisible();
    await expect(page.getByText(/this file contains personal data/i)).toBeVisible();

    await page.getByRole('button', { name: /confirm contract/i }).click();

    // Success screen
    await expect(page.getByRole('heading', { name: /contract confirmed/i })).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByText(/week 1 milestone reached/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /data contract/i })).toBeVisible();
  });

  test('rejects .xlsm macro-enabled files', async ({ page }, testInfo) => {
    const fixtureDir = testInfo.outputPath();
    const fixturePath = path.join(fixtureDir, 'evil.xlsm');
    // A minimal .xlsm is essentially an .xlsx; the parser rejects by extension
    writeFileSync(fixturePath, generateRetailMessy());

    await page.goto('/upload');
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(fixturePath);
    await page.getByRole('button', { name: /^continue$/i }).click();

    await expect(page.getByRole('alert')).toContainText(/macro/i, { timeout: 10_000 });
  });

  test('makes no network requests during upload flow', async ({ page }, testInfo) => {
    const fixturePath = path.join(testInfo.outputPath(), 'retail_messy.xlsx');
    writeFileSync(fixturePath, generateRetailMessy());

    const external: string[] = [];
    page.on('request', (req) => {
      try {
        const url = new URL(req.url());
        if (
          !['localhost', '127.0.0.1'].includes(url.hostname) &&
          url.protocol !== 'data:' &&
          url.protocol !== 'blob:'
        ) {
          external.push(req.url());
        }
      } catch {
        // ignore
      }
    });

    await page.goto('/upload');
    await page.locator('input[type="file"]').setInputFiles(fixturePath);
    await page.getByRole('button', { name: /^continue$/i }).click();
    await page.waitForTimeout(2_000);

    expect(external).toEqual([]);
  });
});
