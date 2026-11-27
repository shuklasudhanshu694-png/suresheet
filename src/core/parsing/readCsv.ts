import Papa from 'papaparse';

import { AppError } from '@lib/errors';
import { sha256 } from '@lib/hash';
import type { CellValue, RawCell, RawSheet, RawWorkbook } from '@core/types';

import { detectHeaderCandidates } from './detectHeader';

const MAX_ROWS = 500_000;
const MAX_COLS = 500;

export async function readCsv(fileName: string, buffer: ArrayBuffer): Promise<RawWorkbook> {
  const decoder = new TextDecoder('utf-8');
  const text = decoder.decode(buffer);
  if (!text.trim()) {
    throw new AppError('FILE_EMPTY', 'The CSV file is empty.');
  }

  const fileHash = await sha256(new Uint8Array(buffer));

  const result = Papa.parse<string[]>(text, {
    header: false,
    skipEmptyLines: 'greedy',
    dynamicTyping: false,
  });

  if (result.errors.length > 0) {
    const first = result.errors[0];
    if (first && first.type === 'Delimiter' && result.data.length === 0) {
      throw new AppError('FILE_CORRUPT', 'Could not detect a CSV delimiter.');
    }
  }

  const rows = result.data;
  if (rows.length === 0) {
    throw new AppError('FILE_EMPTY', 'The CSV file contains no rows.');
  }
  if (rows.length > MAX_ROWS) {
    throw new AppError('FILE_TOO_LARGE', `CSV has ${rows.length} rows (limit ${MAX_ROWS}).`);
  }

  let columnCount = 0;
  for (const row of rows) {
    if (row.length > columnCount) columnCount = row.length;
  }
  if (columnCount > MAX_COLS) {
    throw new AppError('FILE_TOO_LARGE', `CSV has ${columnCount} columns (limit ${MAX_COLS}).`);
  }

  const cells: RawCell[] = [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    if (!row) continue;
    for (let c = 0; c < row.length; c++) {
      const raw = row[c];
      if (raw === undefined || raw === null) continue;
      const trimmed = raw.trim();
      if (trimmed === '') continue;
      const value: CellValue = coerceCsvValue(trimmed);
      const type = typeof value === 'number' ? 'number' : 'string';
      cells.push({ row: r + 1, col: c + 1, value, type });
    }
  }

  const sheet: RawSheet = {
    name: 'Sheet1',
    index: 0,
    hidden: false,
    veryHidden: false,
    rowCount: rows.length,
    columnCount,
    cells,
    merges: [],
    hiddenRows: [],
    hiddenCols: [],
    headerCandidates: detectHeaderCandidates(cells, rows.length, columnCount).map((c) => c.row),
  };

  return {
    fileName,
    fileSize: buffer.byteLength,
    fileHash,
    fileType: 'csv',
    sheetCount: 1,
    sheets: [sheet],
    dateSystem: 1900,
    hasMacros: false,
    isPasswordProtected: false,
    activeSheetIndex: 0,
  };
}

function coerceCsvValue(input: string): CellValue {
  // Numeric? Keep as number only if it doesn't have leading zeros (to preserve phone/pincode/ID).
  if (/^0\d+/.test(input)) return input;
  if (/^-?\d+$/.test(input)) {
    const n = Number(input);
    if (Number.isFinite(n)) return n;
  }
  if (/^-?\d+\.\d+$/.test(input)) {
    const n = Number(input);
    if (Number.isFinite(n)) return n;
  }
  return input;
}