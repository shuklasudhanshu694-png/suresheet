import type { CellValue } from '@core/types';

export type AggOp = 'sum' | 'count' | 'avg' | 'min' | 'max' | 'count_distinct';

export function aggregate(values: ReadonlyArray<CellValue>, op: AggOp): number | string | null {
  const numbers = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v));

  switch (op) {
    case 'count':
      return values.filter((v) => v !== null && v !== undefined && v !== '').length;
    case 'count_distinct': {
      const set = new Set(values.map((v) => String(v ?? '')));
      return set.size;
    }
    case 'sum':
      return numbers.reduce((a, b) => a + b, 0);
    case 'avg':
      if (numbers.length === 0) return null;
      return numbers.reduce((a, b) => a + b, 0) / numbers.length;
    case 'min':
      if (numbers.length === 0) return null;
      return Math.min(...numbers);
    case 'max':
      if (numbers.length === 0) return null;
      return Math.max(...numbers);
    default:
      return null;
  }
}