import type ExcelJS from 'exceljs';

import type { FormattingRule } from '@core/types';

import { evaluateFormattingRules, type StyleMap } from './rules';

export interface ApplyFormattingInput {
  readonly worksheet: ExcelJS.Worksheet;
  readonly styles: StyleMap;
  readonly headerRowOffset: number;
}

/**
 * Apply computed cell styles to a worksheet.
 * Row 1 is the header, so data row `i` maps to Excel row `i + 1`.
 */
export function applyFormatting(input: ApplyFormattingInput): void {
  const { worksheet, styles } = input;
  styles.forEach((rowStyles, rowIdx) => {
    const excelRow = worksheet.getRow(rowIdx + 2);
    for (const [colIdxStr, style] of Object.entries(rowStyles)) {
      const colIdx = Number(colIdxStr);
      const cell = excelRow.getCell(colIdx + 1);
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: style.fillArgb },
      };
      cell.font = {
        ...(cell.font ?? {}),
        color: { argb: style.textArgb },
        bold: style.bold ?? cell.font?.bold,
      };
    }
  });
}

export function normalizeFormattingConfig(rules: ReadonlyArray<FormattingRule>): ReadonlyArray<FormattingRule> {
  return rules.map((r) => ({
    ...r,
    thresholds: Object.fromEntries(Object.entries(r.thresholds).sort()),
  }));
}

export { evaluateFormattingRules };