import type { CellValue, LogInput } from '@core/types';

export type CleanTextMode = 'trim' | 'collapse' | 'casefold_lower' | 'casefold_upper';

export interface CleanTextConfig {
  readonly columnIndexes: ReadonlyArray<number>;
  readonly mode: CleanTextMode;
}

export interface CleanTextResult {
  readonly rows: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly audit: ReadonlyArray<LogInput>;
}

export function cleanText(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: CleanTextConfig,
): CleanTextResult {
  const audit: LogInput[] = [];
  const targets = new Set(config.columnIndexes);

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (!targets.has(colIdx)) return cell;
      if (typeof cell !== 'string') return cell;
      const before = cell;
      let after = cell;
      switch (config.mode) {
        case 'trim':
          after = cell.trim();
          break;
        case 'collapse':
          after = cell.replace(/\s+/g, ' ').trim();
          break;
        case 'casefold_lower':
          after = cell.trim().toLowerCase();
          break;
        case 'casefold_upper':
          after = cell.trim().toUpperCase();
          break;
      }
      if (after !== before) {
        audit.push({
          step: 'clean',
          rule: `clean.text.${config.mode}`,
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before,
          after,
          reason: `Text ${config.mode}`,
        });
      }
      return after;
    }),
  );

  return { rows: out, audit };
}