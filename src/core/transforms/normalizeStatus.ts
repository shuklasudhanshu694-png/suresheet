import type { CellValue, LogInput } from '@core/types';

export interface NormalizeStatusConfig {
  readonly columnIndex: number;
  readonly aliasMap: Readonly<Record<string, string>>;
}

export function normalizeStatus(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: NormalizeStatusConfig,
): { rows: ReadonlyArray<ReadonlyArray<CellValue>>; audit: ReadonlyArray<LogInput> } {
  const audit: LogInput[] = [];
  const map = new Map<string, string>();
  for (const [k, v] of Object.entries(config.aliasMap)) {
    map.set(k.trim().toLowerCase(), v);
  }

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (colIdx !== config.columnIndex) return cell;
      if (typeof cell !== 'string') return cell;
      const normalized = map.get(cell.trim().toLowerCase());
      if (normalized && normalized !== cell) {
        audit.push({
          step: 'clean',
          rule: 'clean.status.normalize',
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before: cell,
          after: normalized,
          reason: 'Status synonym normalized',
        });
        return normalized;
      }
      return cell;
    }),
  );

  return { rows: out, audit };
}