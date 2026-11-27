import type { CellValue, InferredType } from '@core/types';

interface ValueSample {
  readonly value: CellValue;
}

const DATE_PATTERNS = [
  /^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$/,
  /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/,
  /^\d{1,2}\s+\w{3,9}\s+\d{4}$/,
  /^\w{3,9}\s+\d{1,2},?\s+\d{4}$/,
];

export function inferType(values: ReadonlyArray<ValueSample>): InferredType {
  const nonEmpty = values.filter((v) => v.value !== null && v.value !== undefined && v.value !== '');
  if (nonEmpty.length === 0) return 'empty';

  let numbers = 0;
  let dates = 0;
  let booleans = 0;
  let strings = 0;

  for (const { value } of nonEmpty) {
    if (typeof value === 'number') {
      numbers++;
      continue;
    }
    if (typeof value === 'boolean') {
      booleans++;
      continue;
    }
    if (value instanceof Date) {
      dates++;
      continue;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
        numbers++;
      } else if (DATE_PATTERNS.some((re) => re.test(trimmed))) {
        dates++;
      } else {
        strings++;
      }
      continue;
    }
    strings++;
  }

  const total = nonEmpty.length;
  const strictMajority = total / 2;

  if (numbers > strictMajority) return 'number';
  if (dates > strictMajority) return 'date';
  if (booleans > strictMajority) return 'boolean';
  if (strings > strictMajority) return 'string';
  return 'mixed';
}