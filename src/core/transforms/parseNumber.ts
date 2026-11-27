import type { CellValue, LogInput } from '@core/types';

export interface ParseNumberConfig {
  readonly columnIndexes: ReadonlyArray<number>;
  readonly allowCurrency: boolean;
  readonly treatBlankAsZero: boolean;
}

export interface ParseNumberResult {
  readonly rows: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly audit: ReadonlyArray<LogInput>;
  readonly converted: number;
  readonly failed: number;
}

const CURRENCY_STRIP = /[₹$€£¥,\s]/g;

export function parseNumberValue(
  input: CellValue,
  allowCurrency: boolean,
): { value: number | null; changed: boolean } {
  if (input === null || input === undefined || input === '') {
    return { value: null, changed: false };
  }
  if (typeof input === 'number') return { value: input, changed: false };
  if (typeof input === 'boolean') return { value: null, changed: false };
  if (input instanceof Date) return { value: null, changed: false };
  if (typeof input !== 'string') return { value: null, changed: false };

  let s = input.trim();
  if (s === '') return { value: null, changed: false };

  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }

  if (allowCurrency) {
    s = s.replace(CURRENCY_STRIP, '');
  }

  if (!/^-?\d+(?:\.\d+)?$/.test(s)) {
    return { value: null, changed: false };
  }
  const n = Number(s) * (negative ? -1 : 1);
  if (!Number.isFinite(n)) return { value: null, changed: false };
  return { value: n, changed: true };
}

export function parseNumber(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: ParseNumberConfig,
): ParseNumberResult {
  const audit: LogInput[] = [];
  const targets = new Set(config.columnIndexes);
  let converted = 0;
  let failed = 0;

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (!targets.has(colIdx)) return cell;
      if (cell === null || cell === undefined || cell === '') {
        if (config.treatBlankAsZero) {
          audit.push({
            step: 'clean',
            rule: 'clean.number.blank-zero',
            columnId: `col-${colIdx}`,
            rowIndex: rowIdx + 1,
            before: cell,
            after: 0,
            reason: 'Blank treated as 0',
          });
          return 0;
        }
        return cell;
      }
      const parsed = parseNumberValue(cell, config.allowCurrency);
      if (parsed.value === null) {
        if (typeof cell === 'string' && cell.trim() !== '') failed++;
        return cell;
      }
      if (parsed.changed) {
        converted++;
        audit.push({
          step: 'clean',
          rule: 'clean.number.parse',
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before: cell,
          after: parsed.value,
          reason: 'Text number converted',
        });
        return parsed.value;
      }
      return cell;
    }),
  );

  return { rows: out, audit, converted, failed };
}