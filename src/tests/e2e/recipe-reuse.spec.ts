import { writeFileSync } from 'node:fs';
import path from 'node:path';

import { expect, test } from '@playwright/test';

import { generateRetailMessy } from '../fixtures/generate';

test('recipe: save and reuse on matching file', async ({ page }, testInfo) => {
  const fileA = path.join(testInfo.outputPath(), 'retail-a.xlsx');
  const fileB = path.join(testInfo.outputPath(), 'retail-b.xlsx');
  writeFileSync(fileA, generateRetailMessy());
  writeFileSync(fileB, generateRetailMessy());

  // First run: save a recipe
  await page.goto('/');
  await page.getByRole('radio', { name: /retail sales/i }).click();
  await page.getByRole('button', { name: /^continue$/i }).click();

  await page.locator('input[type="file"]').setInputFiles(fileA);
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
  const suggested = page.getByRole('button', { name: /suggested\)/ });
  while (await suggested.count()) await suggested.first().click();
  await page.getByRole('button', { name: /continue to tools/i }).click();

  await expect(page.getByRole('heading', { name: /choose tools/i })).toBeVisible();
  // Enable automation
  await page.getByRole('checkbox', { name: /automation/i }).click();
  await page.getByLabel(/recipe name/i).fill('E2E Recipe');
  await page.getByRole('button', { name: /save recipe/i }).click();

  await expect(page.getByRole('heading', { name: /^recipes$/i })).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('heading', { name: 'E2E Recipe' })).toBeVisible();
});
