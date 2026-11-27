import type { RawSheet } from '@core/types';

export interface MergedCheck {
  readonly inHeader: number;
  readonly inBody: number;
  readonly ranges: ReadonlyArray<{ top: number; left: number; bottom: number; right: number }>;
}

/**
 * Splits merged ranges into header-overlap and body-overlap.
 * The UI uses this to warn before filling or unmerging.
 */
export function detectMerged(sheet: RawSheet, headerRow: number): MergedCheck {
  let inHeader = 0;
  let inBody = 0;
  for (const m of sheet.merges) {
    if (m.top <= headerRow) inHeader++;
    else inBody++;
  }
  return { inHeader, inBody, ranges: sheet.merges };
}