import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Match the browser's Intl behavior in Node.
process.env.TZ = 'UTC';

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// Silence noisy console during tests unless DEBUG is set.
if (!process.env.DEBUG) {
  vi.spyOn(console, 'debug').mockImplementation(() => undefined);
  vi.spyOn(console, 'info').mockImplementation(() => undefined);
}

// Provide a crypto.randomUUID fallback for older jsdom versions.
if (typeof globalThis.crypto === 'undefined') {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).crypto = {};
}
if (typeof globalThis.crypto.randomUUID !== 'function') {
  let counter = 0;
  globalThis.crypto.randomUUID = () => {
    counter += 1;
    return `00000000-0000-4000-8000-${String(counter).padStart(12, '0')}` as `${string}-${string}-${string}-${string}-${string}`;
  };
}