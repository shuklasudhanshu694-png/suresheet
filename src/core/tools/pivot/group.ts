import type { CellValue, TabularData } from '@core/types';

export interface GroupingKey {
  readonly key: string;
  readonly display: string;
  readonly rowIndexes: ReadonlyArray<number>;
}

export function groupBy(
  table: TabularData,
  keys: ReadonlyArray<string>,
): ReadonlyArray<GroupingKey> {
  const idxs = keys.map((k) => table.sourceColumnIds.indexOf(k)).filter((i) => i >= 0);
  if (idxs.length === 0) {
    return [{ key: '__all__', display: '(All)', rowIndexes: table.rows.map((_, i) => i) }];
  }

  const buckets = new Map<string, { display: string; rowIndexes: number[] }>();
  table.rows.forEach((row, idx) => {
    const parts = idxs.map((i) => String(row[i] ?? ''));
    const key = parts.join('||');
    const display = parts.map((p) => p || '(blank)').join(' / ');
    if (!buckets.has(key)) buckets.set(key, { display, rowIndexes: [] });
    buckets.get(key)?.rowIndexes.push(idx);
  });

  return Array.from(buckets.entries())
    .map(([key, b]) => ({ key, display: b.display, rowIndexes: b.rowIndexes }))
    .sort((a, b) => a.display.localeCompare(b.display));
}

export function formatDateBin(value: CellValue, bin: 'day' | 'week' | 'month' | 'quarter' | 'year'): string {
  if (!(value instanceof Date)) return String(value ?? '');
  const y = value.getUTCFullYear();
  const m = value.getUTCMonth() + 1;
  switch (bin) {
    case 'day':
      return `${y}-${String(m).padStart(2, '0')}-${String(value.getUTCDate()).padStart(2, '0')}`;
    case 'week':
      return `${y}-W${String(Math.ceil(value.getUTCDate() / 7)).padStart(2, '0')}`;
    case 'month':
      return `${y}-${String(m).padStart(2, '0')}`;
    case 'quarter':
      return `${y}-Q${Math.ceil(m / 3)}`;
    case 'year':
      return String(y);
    default:
      return String(value);
  }
}