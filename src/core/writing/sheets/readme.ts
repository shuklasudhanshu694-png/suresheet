import type ExcelJS from 'exceljs';

import type { AuditEntry, DataContract, Issue } from '@core/types';

import { styleHeaderRow } from '../styling';

export interface ReadmeInput {
  readonly fileName: string;
  readonly fileHash: string;
  readonly contract: DataContract;
  readonly rowCount: number;
  readonly issueCount: number;
  readonly auditCount: number;
  readonly issues: ReadonlyArray<Issue>;
  readonly auditLog: ReadonlyArray<AuditEntry>;
}

export function writeReadme(workbook: ExcelJS.Workbook, input: ReadmeInput): void {
  const ws = workbook.addWorksheet('README');

  ws.getColumn(1).width = 26;
  ws.getColumn(2).width = 80;

  ws.addRow(['SheetSure — Output Workbook']).font = { bold: true, size: 16 };
  ws.addRow([]);

  section(ws, 'Source');
  kv(ws, 'File name', input.fileName);
  kv(ws, 'SHA-256', input.fileHash);
  kv(ws, 'Generated', new Date().toISOString());
  ws.addRow([]);

  section(ws, 'Contract');
  kv(ws, 'Sheet', input.contract.sheetName);
  kv(ws, 'Header row', String(input.contract.headerRow));
  kv(ws, 'Range', `${input.contract.range.from}:${input.contract.range.to}`);
  kv(ws, 'Fingerprint', input.contract.fingerprint.slice(0, 32));
  ws.addRow([]);

  section(ws, 'Contents');
  kv(ws, '1. Cleaned Data', `${input.rowCount} rows`);
  kv(ws, '2. Summary', 'Pivot-style aggregation');
  kv(ws, '3. Issues', `${input.issueCount} detected`);
  kv(ws, '4. Change Log', `${input.auditCount} entries`);
  kv(ws, '5. README', 'this sheet');
  ws.addRow([]);

  section(ws, 'Column Roles');
  for (const [colId, role] of Object.entries(input.contract.roles)) {
    kv(ws, colId, role);
  }
  ws.addRow([]);

  section(ws, 'Safety');
  ws.addRow(['Your file never left your device.']);
  ws.addRow(['Every change is logged in the Change Log sheet.']);
  ws.addRow(['Formula injection was neutralized on export.']);
}

function section(ws: ExcelJS.Worksheet, title: string): void {
  const row = ws.addRow([title]);
  styleHeaderRow(row);
}

function kv(ws: ExcelJS.Worksheet, key: string, value: string): void {
  ws.addRow([key, value]);
}