import type { RawCell } from '@core/types';

const TOTAL_WORDS = /^(?:sub\s*)?(?:grand\s*)?total$/i;

/**
 * Detects rows that look like subtotal/total rows.
 * v1: purely label-based — full numeric-equality detection lands in Week 2.
 */
export interface SubtotalCheck {
  readonly rows: ReadonlyArray<number>;
}

export function detectSubtotals(cells: ReadonlyArray<RawCell>): SubtotalCheck {
  const rows = new Set<number>();
  for (const cell of cells) {
    if (typeof cell.value === 'string' && TOTAL_WORDS.test(cell.value.trim())) {
      rows.add(cell.row);
    }
  }
  return { rows: Array.from(rows).sort((a, b) => a - b) };
}