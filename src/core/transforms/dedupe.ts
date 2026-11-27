import type { CellValue, LogInput } from '@core/types';

export type DedupeStrategy = 'first' | 'last' | 'aggregate' | 'error';

export interface DedupeConfig {
  readonly keyColumns: ReadonlyArray<number>;
  readonly valueColumns: ReadonlyArray<number>;
  readonly strategy: DedupeStrategy;
}

export interface DedupeResult {
  readonly rows: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly audit: ReadonlyArray<LogInput>;
  readonly removedCount: number;
  readonly groups: number;
}

export function dedupe(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: DedupeConfig,
  rowNumbers: ReadonlyArray<number>,
): DedupeResult {
  const rowIndexFor = (originalIndex: number | undefined): number | undefined =>
    originalIndex === undefined ? undefined : rowNumbers[originalIndex];
  const audit: LogInput[] = [];
  const buckets = new Map<string, Array<{ row: ReadonlyArray<CellValue>; originalIndex: number }>>();

  rows.forEach((row, idx) => {
    const key = config.keyColumns.map((c) => String(row[c] ?? '').trim().toLowerCase()).join('||');
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)?.push({ row, originalIndex: idx });
  });

  const out: CellValue[][] = [];
  let removedCount = 0;
  let groups = 0;

  for (const [, group] of buckets) {
    if (group.length === 1) {
      const only = group[0];
      if (only) out.push([...only.row]);
      continue;
    }
    groups++;
    if (config.strategy === 'error') {
      throw new Error(`Duplicate key detected in ${group.length} rows`);
    }
    if (config.strategy === 'first') {
      const kept = group[0];
      if (kept) out.push([...kept.row]);
      removedCount += group.length - 1;
      audit.push({
        step: 'clean',
        rule: 'clean.dedupe.first',
        rowIndex: rowIndexFor(kept?.originalIndex),
        before: group.length,
        after: 1,
        reason: 'Kept first row of duplicate group',
      });
    } else if (config.strategy === 'last') {
      const kept = group[group.length - 1];
      if (kept) out.push([...kept.row]);
      removedCount += group.length - 1;
      audit.push({
        step: 'clean',
        rule: 'clean.dedupe.last',
        rowIndex: rowIndexFor(kept?.originalIndex),
        before: group.length,
        after: 1,
        reason: 'Kept last row of duplicate group',
      });
    } else {
      const base = [...(group[0]?.row ?? [])];
      for (const valueCol of config.valueColumns) {
        let sum = 0;
        let numeric = true;
        for (const g of group) {
          const v = g.row[valueCol];
          if (typeof v !== 'number') {
            numeric = false;
            break;
          }
          sum += v;
        }
        if (numeric) base[valueCol] = sum;
      }
      out.push(base);
      removedCount += group.length - 1;
      audit.push({
        step: 'clean',
        rule: 'clean.dedupe.aggregate',
        rowIndex: rowIndexFor(group[0]?.originalIndex),
        before: group.length,
        after: 1,
        reason: 'Aggregated duplicate group (sum)',
      });
    }
  }

  return {
    rows: out,
    audit,
    removedCount,
    groups,
  };
}