import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

import { describe, expect, it } from 'vitest';

import { BUNDLE_BUDGETS_KB, TOTAL_SHELL_BUDGET_KB } from '@lib/limits';

const DIST_ASSETS = path.resolve(__dirname, '../../../dist/assets');

function chunkGzipKb(file: string): number {
  const buf = readFileSync(file);
  const gz = gzipSync(buf, { level: 9 });
  return Math.round((gz.byteLength / 1024) * 10) / 10;
}

describe('bundle size budgets', () => {
  it('dist/assets exists (run build before perf tests)', () => {
    expect(statSync(DIST_ASSETS).isDirectory()).toBe(true);

    const files = readdirSync(DIST_ASSETS).filter((f) => f.endsWith('.js'));

    for (const [name, budgetKb] of Object.entries(BUNDLE_BUDGETS_KB)) {
      const chunk = files.find((f) => f.startsWith(name));
      if (!chunk) continue;
      const size = chunkGzipKb(path.join(DIST_ASSETS, chunk));
      expect(size, `${name} gzipped ${size} KB > budget ${budgetKb} KB`).toBeLessThanOrEqual(
        budgetKb,
      );
    }

    // Shell budget: app, shared vendor, and component runtime chunks combined.
    const shellFiles = files.filter(
      (f) =>
        f.startsWith('index') ||
        f.startsWith('vendor-shared') ||
        f.startsWith('vendor-radix') ||
        f.startsWith('vendor-icons'),
    );
    const shellTotal = shellFiles.reduce(
      (sum, f) => sum + chunkGzipKb(path.join(DIST_ASSETS, f)),
      0,
    );
    expect(
      shellTotal,
      `shell ${shellTotal} KB > budget ${TOTAL_SHELL_BUDGET_KB} KB`,
    ).toBeLessThanOrEqual(TOTAL_SHELL_BUDGET_KB);
  });
});
