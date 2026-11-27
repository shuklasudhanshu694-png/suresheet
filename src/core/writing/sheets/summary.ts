import type ExcelJS from 'exceljs';

import type { PivotResult } from '@core/types';

import { applyBorders, styleHeaderRow } from '../styling';

export function writeSummary(workbook: ExcelJS.Workbook, pivot: PivotResult | null): void {
  const ws = workbook.addWorksheet('Summary');

  if (!pivot) {
    ws.addRow(['(No pivot configured)']);
    return;
  }

  const header: (string | number)[] = ['', ...pivot.columnHeaders, 'Total'];
  const headerRow = ws.addRow(header);
  styleHeaderRow(headerRow);
  applyBorders(headerRow);

  pivot.rowHeaders.forEach((rh, i) => {
    const row: (string | number | null)[] = [rh];
    for (const c of pivot.cells[i] ?? []) row.push(c.value);
    row.push(pivot.rowTotals[i]?.value ?? null);
    const r = ws.addRow(row);
    applyBorders(r);
  });

  const totalsRow: (string | number | null)[] = ['Total'];
  for (const c of pivot.columnTotals) totalsRow.push(c.value);
  totalsRow.push(pivot.grandTotal.value);
  const r = ws.addRow(totalsRow);
  r.font = { bold: true };
  applyBorders(r);

  ws.getColumn(1).width = 24;
  for (let i = 2; i <= pivot.columnHeaders.length + 2; i++) {
    ws.getColumn(i).width = 14;
  }

  ws.addRow([]);
  ws.addRow([`Measure: ${pivot.measureOp}(${pivot.measureLabel})`]);
  ws.addRow([`Source rows: ${pivot.sourceRowCount}`]);
}