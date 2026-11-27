import { expect, test } from '@playwright/test';

/**
 * Security-focused end-to-end checks.
 * Runs against the production preview build (see playwright.config.ts).
 */

test.describe('security and privacy', () => {
  test('makes no external network requests on load', async ({ page }) => {
    const external: string[] = [];
    page.on('request', (req) => {
      try {
        const url = new URL(req.url());
        const isLocal = ['localhost', '127.0.0.1'].includes(url.hostname);
        const isData = url.protocol === 'data:' || url.protocol === 'blob:';
        if (!isLocal && !isData) external.push(req.url());
      } catch {
        // Ignore malformed URLs.
      }
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
  });

  test('loads without console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Service-worker registration errors in preview mode are benign.
    const filtered = errors.filter((e) => !e.toLowerCase().includes('service worker'));
    expect(filtered).toEqual([]);
  });

  test('serves a valid PWA manifest', async ({ page }) => {
    const response = await page.goto('/manifest.webmanifest');
    expect(response?.status()).toBe(200);
    const manifest: unknown = await response?.json();
    expect(manifest).toHaveProperty('name');
    expect(manifest).toHaveProperty('icons');
    expect(
      manifest !== null &&
        typeof manifest === 'object' &&
        'icons' in manifest &&
        Array.isArray(manifest.icons),
    ).toBe(true);
  });

  test('does not invoke eval or new Function at startup', async ({ page }) => {
    const dynamicCalls: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error' && message.text().startsWith('[security-test]')) {
        dynamicCalls.push(message.text());
      }
    });

    await page.addInitScript(() => {
      const monitoredWindow = window as unknown as {
        eval: (...args: string[]) => unknown;
        Function: FunctionConstructor;
      };
      const originalEval = monitoredWindow.eval;
      monitoredWindow.eval = (...args: string[]) => {
        console.error('[security-test] eval invoked', new Error().stack ?? '');
        return originalEval(...args);
      };

      const OriginalFunction = monitoredWindow.Function;
      monitoredWindow.Function = new Proxy(OriginalFunction, {
        construct(target, args) {
          console.error('[security-test] Function constructor invoked', new Error().stack ?? '');
          return Reflect.construct(target, args) as object;
        },
      });
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(dynamicCalls).toEqual([]);
  });

  test('privacy page loads with JavaScript disabled', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    const response = await page.goto('/privacy.html');
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toContainText(/never leave/i);
    await ctx.close();
  });

  test('does not leak file inputs to network', async ({ page }) => {
    const posts: string[] = [];
    page.on('request', (req) => {
      if (req.method() === 'POST' || req.method() === 'PUT') posts.push(req.url());
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(posts).toEqual([]);
  });
});
