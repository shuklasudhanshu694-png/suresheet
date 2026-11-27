import * as XLSX from 'xlsx';

import { AppError } from '@lib/errors';
import { sha256 } from '@lib/hash';
import type { CellValue, RawCell, RawSheet, RawWorkbook } from '@core/types';

import { detectDateSystem } from './detectDateSystem';
import { detectHeaderCandidates } from './detectHeader';
import { detectProtection } from './detectProtection';

export async function readXlsx(fileName: string, buffer: ArrayBuffer): Promise<RawWorkbook> {
  const bytes = new Uint8Array(buffer);
  const lowerName = fileName.toLowerCase();
  const ext = lowerName.endsWith('.xlsm')
    ? 'xlsm'
    : lowerName.endsWith('.xls')
      ? 'xls'
      : 'xlsx';

  if (ext === 'xlsm') {
    throw new AppError(
      'FILE_MACRO_BLOCKED',
      'Macro-enabled files (.xlsm) are not accepted.',
    );
  }

  const protection = detectProtection(bytes, ext === 'xls' ? 'xls' : 'xlsx');
  if (protection.isProtected) {
    throw new AppError('FILE_PASSWORD_PROTECTED', protection.reason ?? 'File is protected');
  }

  const fileHash = await sha256(bytes);

  let xlsxWorkbook: XLSX.WorkBook;
  try {
    xlsxWorkbook = XLSX.read(buffer, {
      type: 'array',
      cellFormula: true,
      cellDates: true,
      cellNF: true,
      cellStyles: false,
      bookVBA: false,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    if (/password|encrypt|cfb|encrypted/i.test(message)) {
      throw new AppError('FILE_PASSWORD_PROTECTED', 'The file is password-protected.');
    }
    throw new AppError('FILE_CORRUPT', 'The file could not be parsed as an Excel workbook.', {
      cause: err,
    });
  }

  if (!xlsxWorkbook.SheetNames || xlsxWorkbook.SheetNames.length === 0) {
    throw new AppError('FILE_EMPTY', 'The workbook contains no sheets.');
  }

  const hasMacros = Boolean(
    xlsxWorkbook.vbaraw ||
      (xlsxWorkbook as { Workbook?: { VBAProject?: unknown } }).Workbook?.VBAProject,
  );
  if (hasMacros) {
    throw new AppError('FILE_MACRO_BLOCKED', 'The workbook contains macros. Save as .xlsx first.');
  }

  const dateSystem = detectDateSystem(xlsxWorkbook);

  const sheets: RawSheet[] = xlsxWorkbook.SheetNames.map((name, index) => {
    const worksheet = xlsxWorkbook.Sheets[name];
    if (!worksheet) {
      throw new AppError('FILE_CORRUPT', `Sheet "${name}" could not be read.`);
    }
    return buildSheet(name, index, worksheet, xlsxWorkbook, index);
  });

  return {
    fileName,
    fileSize: buffer.byteLength,
    fileHash,
    fileType: 'xlsx',
    sheetCount: sheets.length,
    sheets,
    dateSystem,
    hasMacros: false,
    isPasswordProtected: false,
    activeSheetIndex: 0,
  };
}

function buildSheet(
  name: string,
  index: number,
  worksheet: XLSX.WorkSheet,
  workbook: XLSX.WorkBook,
  sheetIndex: number,
): RawSheet {
  const ref: string = worksheet['!ref'] ?? 'A1:A1';
  const range = XLSX.utils.decode_range(ref);
  const rowCount = range.e.r - range.s.r + 1;
  const columnCount = range.e.c - range.s.c + 1;

  const cells: RawCell[] = [];
  for (let r = range.s.r; r <= range.e.r; r++) {
    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = worksheet[addr] as XLSX.CellObject | undefined;
      if (!cell) continue;
      if (cell.v === undefined || cell.v === null) continue;
      if (cell.v === '') continue;

      const value = normalizeCellValue(cell.v);
      if (value === null) continue;

      const formula = typeof cell.f === 'string' ? cell.f : undefined;
      const type = mapCellType(cell.t);

      const raw: RawCell = formula
        ? { row: r + 1, col: c + 1, value, formula, type }
        : { row: r + 1, col: c + 1, value, type };
      cells.push(raw);
    }
  }

  const merges = (worksheet['!merges'] ?? []).map((m) => ({
    top: m.s.r + 1,
    left: m.s.c + 1,
    bottom: m.e.r + 1,
    right: m.e.c + 1,
  }));

  const hiddenRows: number[] = [];
  const rows = worksheet['!rows'] as Array<{ hidden?: boolean } | undefined> | undefined;
  if (rows) {
    rows.forEach((row, i) => {
      if (row?.hidden) hiddenRows.push(i + 1);
    });
  }

  const hiddenCols: number[] = [];
  const cols = worksheet['!cols'] as Array<{ hidden?: boolean } | undefined> | undefined;
  if (cols) {
    cols.forEach((col, i) => {
      if (col?.hidden) hiddenCols.push(i + 1);
    });
  }

  const wbSheet = workbook.Workbook?.Sheets?.[sheetIndex];
  const hidden = wbSheet?.Hidden === 1;
  const veryHidden = wbSheet?.Hidden === 2;

  const headerCandidates = detectHeaderCandidates(cells, rowCount, columnCount).map((c) => c.row);

  return {
    name,
    index,
    hidden,
    veryHidden,
    rowCount,
    columnCount,
    cells,
    merges,
    hiddenRows,
    hiddenCols,
    headerCandidates,
  };
}

function normalizeCellValue(v: unknown): CellValue {
  if (v === null || v === undefined) return null;
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return v;
  if (v instanceof Date) return v;
  return String(v);
}

function mapCellType(t: string | undefined): RawCell['type'] {
  switch (t) {
    case 'n':
      return 'number';
    case 's':
    case 'str':
      return 'string';
    case 'b':
      return 'boolean';
    case 'd':
      return 'date';
    case 'e':
      return 'error';
    case 'z':
      return 'empty';
    default:
      return undefined;
  }
}