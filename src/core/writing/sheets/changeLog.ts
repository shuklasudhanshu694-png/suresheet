import type ExcelJS from 'exceljs';

import type { AuditEntry } from '@core/types';

import { applyBorders, styleHeaderRow } from '../styling';

export function writeChangeLog(workbook: ExcelJS.Workbook, log: ReadonlyArray<AuditEntry>): void {
  const ws = workbook.addWorksheet('Change Log');

  const header = ['Timestamp', 'Step', 'Rule', 'Column', 'Row', 'Before', 'After', 'Reason', 'User Choice'];
  const headerRow = ws.addRow(header);
  styleHeaderRow(headerRow);
  applyBorders(headerRow);

  for (const entry of log) {
    const row = ws.addRow([
      entry.timestamp,
      entry.step,
      entry.rule,
      entry.columnId ?? '',
      entry.rowIndex ?? '',
      stringify(entry.before),
      stringify(entry.after),
      entry.reason,
      entry.userChoice ?? '',
    ]);
    applyBorders(row);
  }

  ws.getColumn(1).width = 24;
  ws.getColumn(2).width = 14;
  ws.getColumn(3).width = 26;
  ws.getColumn(4).width = 12;
  ws.getColumn(5).width = 8;
  ws.getColumn(6).width = 20;
  ws.getColumn(7).width = 20;
  ws.getColumn(8).width = 40;
  ws.getColumn(9).width = 16;
}

function stringify(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  if (v instanceof Date) return v.toISOString();
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}