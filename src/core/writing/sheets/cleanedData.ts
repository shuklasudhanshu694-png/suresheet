import type ExcelJS from 'exceljs';

import type { TabularData } from '@core/types';

import { neutralizeCell, neutralizeHeader } from '../csvSafe';
import { alternateRowFill, applyBorders, autoWidth, freezeHeader, styleHeaderRow } from '../styling';

export function writeCleanedData(workbook: ExcelJS.Workbook, table: TabularData): void {
  const ws = workbook.addWorksheet('Cleaned Data', { properties: { defaultRowHeight: 18 } });

  const headerRow = ws.addRow(table.headers.map(neutralizeHeader));
  styleHeaderRow(headerRow);
  applyBorders(headerRow);
  freezeHeader(ws);
  autoWidth(ws, table.headers);

  table.rows.forEach((row, i) => {
    const excelRow = ws.addRow(row.map(neutralizeCell));
    alternateRowFill(excelRow, i);
    applyBorders(excelRow);
    row.forEach((cell, j) => {
      const excelCell = excelRow.getCell(j + 1);
      if (cell instanceof Date) excelCell.numFmt = 'yyyy-mm-dd';
      else if (typeof cell === 'number') excelCell.numFmt = '#,##0.###';
    });
  });

  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: Math.max(1, table.headers.length) } };
}