import type ExcelJS from 'exceljs';

import type { Issue } from '@core/types';

import { applyBorders, styleHeaderRow } from '../styling';

export function writeIssues(workbook: ExcelJS.Workbook, issues: ReadonlyArray<Issue>): void {
  const ws = workbook.addWorksheet('Issues');

  const header = ['ID', 'Severity', 'Type', 'Column', 'Title', 'Description', 'Chosen Resolution'];
  const headerRow = ws.addRow(header);
  styleHeaderRow(headerRow);
  applyBorders(headerRow);

  for (const issue of issues) {
    const row = ws.addRow([
      issue.id,
      issue.severity,
      issue.type,
      issue.columnId ?? '',
      issue.title,
      issue.description,
      issue.chosenResolutionId ?? '(unresolved)',
    ]);
    applyBorders(row);
    const sevCell = row.getCell(2);
    if (issue.severity === 'block') sevCell.font = { color: { argb: 'FFDC2626' }, bold: true };
    else if (issue.severity === 'warn') sevCell.font = { color: { argb: 'FFCA8A04' }, bold: true };
  }

  ws.getColumn(1).width = 26;
  ws.getColumn(2).width = 10;
  ws.getColumn(3).width = 22;
  ws.getColumn(4).width = 12;
  ws.getColumn(5).width = 40;
  ws.getColumn(6).width = 50;
  ws.getColumn(7).width = 22;
}