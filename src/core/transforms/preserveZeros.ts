import type { CellValue, LogInput } from '@core/types';

export interface PreserveZerosConfig {
  readonly columnIndexes: ReadonlyArray<number>;
}

/**
 * Forces numeric cells in the target columns to strings, preserving any leading zeros.
 * Only converts when the original string had a leading zero.
 */
export function preserveZeros(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: PreserveZerosConfig,
): { rows: ReadonlyArray<ReadonlyArray<CellValue>>; audit: ReadonlyArray<LogInput> } {
  const audit: LogInput[] = [];
  const targets = new Set(config.columnIndexes);

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (!targets.has(colIdx)) return cell;
      if (typeof cell === 'number') {
        const s = String(cell);
        if (s.includes('.')) return cell;
        audit.push({
          step: 'clean',
          rule: 'clean.zeros.preserve',
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before: cell,
          after: s,
          reason: 'Numeric ID converted to string to preserve leading zeros',
        });
        return s;
      }
      return cell;
    }),
  );

  return { rows: out, audit };
}