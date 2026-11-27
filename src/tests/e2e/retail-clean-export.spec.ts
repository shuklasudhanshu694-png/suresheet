import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { generateRetailMessy } from '../fixtures/generate';

test('retail flow: upload → contract → issues → tools → preview → export', async ({
  page,
}, testInfo) => {
  const fixture = path.join(testInfo.outputPath(), 'retail.xlsx');
  writeFileSync(fixture, generateRetailMessy());

  await page.goto('/');
  await page.getByRole('radio', { name: /retail sales/i }).click();
  await page.getByRole('button', { name: /^continue$/i }).click();

  await page.locator('input[type="file"]').setInputFiles(fixture);
  await page.getByRole('button', { name: /^continue$/i }).click();

  await expect(page.getByRole('heading', { name: /confirm the structure/i })).toBeVisible({
    timeout: 15000,
  });
  await page.getByRole('button', { name: /^continue$/i }).click();

  await expect(page.getByRole('heading', { name: /confirm columns/i })).toBeVisible({
    timeout: 15000,
  });
  await page.getByRole('button', { name: /confirm contract/i }).click();
  await page.getByRole('button', { name: /review issues/i }).click();

  await expect(page.getByRole('heading', { name: /review issues/i })).toBeVisible({
    timeout: 15000,
  });
  // Accept all suggestions on all issues
  const suggested = page.getByRole('button', { name: /suggested\)/ });
  while (await suggested.count()) await suggested.first().click();
  await page.getByRole('button', { name: /continue to tools/i }).click();

  await expect(page.getByRole('heading', { name: /choose tools/i })).toBeVisible();
  await page.getByRole('button', { name: /run & preview/i }).click();

  await expect(page.getByRole('heading', { name: /^preview$/i })).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(/cleaned data/i)).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: /continue to export/i }).click();

  await expect(page.getByRole('heading', { name: /^export$/i })).toBeVisible();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /download \.xlsx/i }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/sheetsure\.xlsx$/);
});
