import type { CellValue } from '@core/types';

interface ValueSample {
  readonly value: CellValue;
}

export function computeCardinality(values: ReadonlyArray<ValueSample>): number {
  const set = new Set<string>();
  for (const { value } of values) {
    if (value === null || value === undefined || value === '') continue;
    set.add(normalizeForDistinct(value));
  }
  return set.size;
}

function normalizeForDistinct(v: CellValue): string {
  if (v instanceof Date) return v.toISOString();
  return String(v).trim().toLowerCase();
}

export function topValues(
  values: ReadonlyArray<ValueSample>,
  limit: number,
): ReadonlyArray<{ value: string; count: number }> {
  const counts = new Map<string, { display: string; count: number }>();
  for (const { value } of values) {
    if (value === null || value === undefined || value === '') continue;
    const key = normalizeForDistinct(value);
    const display = typeof value === 'string' ? value : String(value);
    const prev = counts.get(key);
    if (prev) prev.count++;
    else counts.set(key, { display, count: 1 });
  }
  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, limit)
    .map((v) => ({ value: v.display, count: v.count }));
}