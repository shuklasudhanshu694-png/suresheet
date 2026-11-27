import type { RawSheet } from '@core/types';

export interface HiddenCheck {
  readonly hiddenRowCount: number;
  readonly hiddenColCount: number;
  readonly hiddenRows: ReadonlyArray<number>;
  readonly hiddenCols: ReadonlyArray<number>;
  readonly sheetHidden: boolean;
  readonly sheetVeryHidden: boolean;
}

export function detectHidden(sheet: RawSheet): HiddenCheck {
  return {
    hiddenRowCount: sheet.hiddenRows.length,
    hiddenColCount: sheet.hiddenCols.length,
    hiddenRows: sheet.hiddenRows,
    hiddenCols: sheet.hiddenCols,
    sheetHidden: sheet.hidden,
    sheetVeryHidden: sheet.veryHidden,
  };
}