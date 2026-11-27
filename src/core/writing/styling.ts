import type ExcelJS from 'exceljs';

export const THEME = {
  headerFill: 'FF1E293B',
  headerFont: 'FFFFFFFF',
  alternateFill: 'FFF1F5F9',
  borderColor: 'FFE2E8F0',
  accent: 'FF2563EB',
} as const;

export function styleHeaderRow(row: ExcelJS.Row): void {
  row.font = { bold: true, color: { argb: THEME.headerFont }, size: 11 };
  row.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: THEME.headerFill },
  };
  row.alignment = { vertical: 'middle', horizontal: 'left' };
  row.height = 22;
}

export function applyBorders(row: ExcelJS.Row): void {
  row.eachCell({ includeEmpty: true }, (cell) => {
    cell.border = {
      top: { style: 'thin', color: { argb: THEME.borderColor } },
      bottom: { style: 'thin', color: { argb: THEME.borderColor } },
      left: { style: 'thin', color: { argb: THEME.borderColor } },
      right: { style: 'thin', color: { argb: THEME.borderColor } },
    };
  });
}

export function alternateRowFill(row: ExcelJS.Row, index: number): void {
  if (index % 2 === 0) {
    row.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: THEME.alternateFill },
    };
  }
}

export function autoWidth(worksheet: ExcelJS.Worksheet, headers: ReadonlyArray<string>): void {
  headers.forEach((h, i) => {
    const col = worksheet.getColumn(i + 1);
    const len = h.length;
    col.width = Math.max(12, Math.min(40, len + 4));
  });
}

export function freezeHeader(worksheet: ExcelJS.Worksheet): void {
  worksheet.views = [{ state: 'frozen', ySplit: 1, xSplit: 0 }];
}