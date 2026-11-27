import type { CellValue, LogInput } from '@core/types';

export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD' | 'DD-MM-YYYY' | 'auto';

export interface ParseDateConfig {
  readonly columnIndexes: ReadonlyArray<number>;
  readonly preferredFormat: DateFormat;
}

export interface ParseDateResult {
  readonly rows: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly audit: ReadonlyArray<LogInput>;
  readonly ambiguousDetected: boolean;
  readonly invalidDetected: boolean;
}

const DMY = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/;
const YMD = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;

export interface ParsedDate {
  readonly value: Date | null;
  readonly ambiguous: boolean;
  readonly format: string | null;
}

export function parseDateValue(input: CellValue, preferred: DateFormat): ParsedDate {
  if (input instanceof Date) return { value: input, ambiguous: false, format: 'date' };
  if (typeof input !== 'string') return { value: null, ambiguous: false, format: null };
  const s = input.trim();
  if (!s) return { value: null, ambiguous: false, format: null };

  const ymd = YMD.exec(s);
  if (ymd) {
    const y = Number(ymd[1]);
    const m = Number(ymd[2]);
    const d = Number(ymd[3]);
    const date = new Date(Date.UTC(y, m - 1, d));
    if (isValid(date, y, m, d)) return { value: date, ambiguous: false, format: 'YYYY-MM-DD' };
    return { value: null, ambiguous: false, format: null };
  }

  const dmy = DMY.exec(s);
  if (dmy) {
    const a = Number(dmy[1]);
    const b = Number(dmy[2]);
    const y = Number(dmy[3]);

    const canDDMM = a <= 31 && b <= 12;
    const canMMDD = a <= 12 && b <= 31;
    const ambiguous = preferred === 'auto' && canDDMM && canMMDD && a !== b;

    let day = 0;
    let month = 0;
    let format = '';

    if (preferred === 'DD/MM/YYYY' || preferred === 'DD-MM-YYYY') {
      day = a;
      month = b;
      format = 'DD/MM/YYYY';
    } else if (preferred === 'MM/DD/YYYY') {
      day = b;
      month = a;
      format = 'MM/DD/YYYY';
    } else {
      if (!canDDMM && canMMDD) {
        day = b;
        month = a;
        format = 'MM/DD/YYYY';
      } else {
        day = a;
        month = b;
        format = 'DD/MM/YYYY';
      }
    }

    const date = new Date(Date.UTC(y, month - 1, day));
    if (isValid(date, y, month, day)) {
      return { value: date, ambiguous, format };
    }
    return { value: null, ambiguous, format: null };
  }

  const fallback = new Date(s);
  if (!Number.isNaN(fallback.getTime())) {
    return { value: fallback, ambiguous: false, format: 'date' };
  }
  return { value: null, ambiguous: false, format: null };
}

function isValid(d: Date, y: number, m: number, day: number): boolean {
  return d.getUTCFullYear() === y && d.getUTCMonth() === m - 1 && d.getUTCDate() === day;
}

export function parseDate(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: ParseDateConfig,
): ParseDateResult {
  const audit: LogInput[] = [];
  const targets = new Set(config.columnIndexes);
  let ambiguousDetected = false;
  let invalidDetected = false;

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (!targets.has(colIdx)) return cell;
      const parsed = parseDateValue(cell, config.preferredFormat);
      if (parsed.ambiguous) ambiguousDetected = true;
      if (cell !== null && cell !== '' && parsed.value === null) invalidDetected = true;
      if (parsed.value === null) return cell;
      if (cell instanceof Date) return cell;
      audit.push({
        step: 'clean',
        rule: 'clean.date.parse',
        columnId: `col-${colIdx}`,
        rowIndex: rowIdx + 1,
        before: cell,
        after: parsed.value.toISOString(),
        reason: `Date parsed as ${parsed.format ?? 'auto'}`,
      });
      return parsed.value;
    }),
  );

  return { rows: out, audit, ambiguousDetected, invalidDetected };
}
