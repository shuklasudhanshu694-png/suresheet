import type { CellValue, LogInput } from '@core/types';

export interface NormalizeCategoryConfig {
  readonly columnIndex: number;
  readonly aliasMap: Readonly<Record<string, string>>;
  readonly fallbackLabel: string;
}

export function normalizeCategory(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: NormalizeCategoryConfig,
): { rows: ReadonlyArray<ReadonlyArray<CellValue>>; audit: ReadonlyArray<LogInput> } {
  const audit: LogInput[] = [];
  const map = new Map<string, string>();
  for (const [k, v] of Object.entries(config.aliasMap)) {
    map.set(k.trim().toLowerCase(), v);
  }

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (colIdx !== config.columnIndex) return cell;
      if (cell === null || cell === undefined || cell === '') {
        audit.push({
          step: 'clean',
          rule: 'clean.category.blank',
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before: cell,
          after: config.fallbackLabel,
          reason: 'Blank category labeled',
        });
        return config.fallbackLabel;
      }
      if (typeof cell !== 'string') return cell;
      const normalized = map.get(cell.trim().toLowerCase());
      if (normalized && normalized !== cell) {
        audit.push({
          step: 'clean',
          rule: 'clean.category.normalize',
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before: cell,
          after: normalized,
          reason: 'Category synonym normalized',
        });
        return normalized;
      }
      return cell;
    }),
  );

  return { rows: out, audit };
}