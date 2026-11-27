import type { CellValue, LogInput } from '@core/types';

export type NameMode = 'flip_comma' | 'titlecase' | 'flip_and_titlecase';

export interface NormalizeNameConfig {
  readonly columnIndexes: ReadonlyArray<number>;
  readonly mode: NameMode;
}

export function normalizeName(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: NormalizeNameConfig,
): { rows: ReadonlyArray<ReadonlyArray<CellValue>>; audit: ReadonlyArray<LogInput> } {
  const audit: LogInput[] = [];
  const targets = new Set(config.columnIndexes);

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (!targets.has(colIdx) || typeof cell !== 'string') return cell;
      const before = cell;
      let after = cell.trim();

      if ((config.mode === 'flip_comma' || config.mode === 'flip_and_titlecase') && after.includes(',')) {
        const parts = after.split(',').map((p) => p.trim());
        if (parts.length === 2 && parts[0] && parts[1]) {
          after = `${parts[1]} ${parts[0]}`;
        }
      }

      if (config.mode === 'titlecase' || config.mode === 'flip_and_titlecase') {
        after = after
          .split(/\s+/)
          .map((w) => (w.length > 0 ? w[0]?.toUpperCase() + w.slice(1).toLowerCase() : w))
          .join(' ');
      }

      if (after !== before) {
        audit.push({
          step: 'clean',
          rule: `clean.name.${config.mode}`,
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before,
          after,
          reason: `Name normalized (${config.mode})`,
        });
        return after;
      }
      return cell;
    }),
  );

  return { rows: out, audit };
}