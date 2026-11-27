import type { CellValue, LogInput } from '@core/types';

export interface SplitMultiValueConfig {
  readonly columnIndex: number;
  readonly delimiter: string;
  readonly keepFirstOnly: boolean;
}

export function splitMultiValue(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: SplitMultiValueConfig,
): { rows: ReadonlyArray<ReadonlyArray<CellValue>>; audit: ReadonlyArray<LogInput> } {
  const audit: LogInput[] = [];

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (colIdx !== config.columnIndex || typeof cell !== 'string') return cell;
      if (!cell.includes(config.delimiter)) return cell;
      const parts = cell.split(config.delimiter).map((p) => p.trim()).filter((p) => p.length > 0);
      if (parts.length <= 1) return cell;
      const kept = config.keepFirstOnly ? (parts[0] ?? cell) : parts.join(' / ');
      audit.push({
        step: 'clean',
        rule: 'clean.multivalue.split',
        columnId: `col-${colIdx}`,
        rowIndex: rowIdx + 1,
        before: cell,
        after: kept,
        reason: `Multi-value cell ${config.keepFirstOnly ? 'kept first' : 'normalized'}`,
      });
      return kept;
    }),
  );

  return { rows: out, audit };
}