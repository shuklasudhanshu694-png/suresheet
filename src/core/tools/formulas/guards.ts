import type { DivideByZero } from '@core/types';

export function applyDivideGuard(
  numerator: number,
  denominator: number,
  guard: DivideByZero,
): number | null | 'NA' {
  if (denominator === 0 || !Number.isFinite(denominator)) {
    if (guard === 'blank') return null;
    if (guard === 'NA') return 'NA';
    return 0;
  }
  const value = numerator / denominator;
  if (!Number.isFinite(value)) return null;
  return value;
}

export function safeAdd(values: ReadonlyArray<unknown>): number {
  let sum = 0;
  for (const v of values) {
    if (typeof v === 'number' && Number.isFinite(v)) sum += v;
  }
  return sum;
}