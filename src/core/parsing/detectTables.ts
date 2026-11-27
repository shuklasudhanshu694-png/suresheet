import type { RawSheet } from '@core/types';

/**
 * Multiple-table detection (v1).
 * Looks for another row in the top region that scores like a header
 * AND is separated from the primary header by at least one blank row.
 * Full multi-table splitting lands in Week 2.
 */
export interface TableDetection {
  readonly tableCount: number;
  readonly primaryHeaderRow: number;
  readonly additionalHeaderRows: ReadonlyArray<number>;
}

export function detectTables(sheet: RawSheet): TableDetection {
  const primary = sheet.headerCandidates[0] ?? 1;
  const additional = sheet.headerCandidates.slice(1).filter((r) => r > primary + 1);
  return {
    tableCount: 1 + additional.length,
    primaryHeaderRow: primary,
    additionalHeaderRows: additional,
  };
}