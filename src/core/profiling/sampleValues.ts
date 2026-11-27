import type { CellValue } from '@core/types';

interface ValueSample {
  readonly value: CellValue;
}

/**
 * Deterministic sample — first N non-null values in original order.
 * Sampling is not randomized so profiles are stable across runs.
 */
export function sampleValues(values: ReadonlyArray<ValueSample>, limit = 20): ReadonlyArray<ValueSample> {
  const out: ValueSample[] = [];
  for (const v of values) {
    if (v.value === null || v.value === undefined || v.value === '') continue;
    out.push(v);
    if (out.length >= limit) break;
  }
  return out;
}