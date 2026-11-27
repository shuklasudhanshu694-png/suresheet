import * as XLSX from 'xlsx';
import { describe, expect, it } from 'vitest';

import { readWorkbook } from '@core/parsing/readWorkbook';

function makeXlsx(rows: unknown[][], sheetName = 'Sheet1'): ArrayBuffer {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  return buf instanceof ArrayBuffer ? buf : new Uint8Array(buf).buffer;
}

describe('readWorkbook(.xlsx)', () => {
  it('parses a simple workbook', async () => {
    const buffer = makeXlsx([
      ['Name', 'Amount', 'Date'],
      ['Aman', 100, '2026-01-01'],
      ['Rahul', 200, '2026-01-02'],
    ]);
    const wb = await readWorkbook('test.xlsx', buffer);
    expect(wb.fileType).toBe('xlsx');
    expect(wb.sheetCount).toBe(1);
    expect(wb.sheets[0]?.name).toBe('Sheet1');
    expect(wb.sheets[0]?.cells.length).toBeGreaterThan(0);
    expect(wb.dateSystem).toBe(1900);
    expect(wb.hasMacros).toBe(false);
    expect(wb.isPasswordProtected).toBe(false);
  });

  it('detects header candidate', async () => {
    const buffer = makeXlsx([
      ['Report Title', '', ''],
      ['', '', ''],
      ['Name', 'Amount', 'Date'],
      ['Aman', 100, '2026-01-01'],
    ]);
    const wb = await readWorkbook('test.xlsx', buffer);
    const candidates = wb.sheets[0]?.headerCandidates ?? [];
    expect(candidates.length).toBeGreaterThan(0);
    expect(candidates).toContain(3);
    expect(candidates.indexOf(3)).toBe(0);
  });

  it('rejects .xlsm files', async () => {
    const buffer = makeXlsx([['A', 'B'], [1, 2]]);
    await expect(readWorkbook('macro.xlsm', buffer)).rejects.toMatchObject({
      code: 'FILE_MACRO_BLOCKED',
    });
  });

  it('rejects empty buffers', async () => {
    await expect(readWorkbook('empty.xlsx', new ArrayBuffer(0))).rejects.toMatchObject({
      code: 'FILE_EMPTY',
    });
  });

  it('rejects unsupported extension', async () => {
    const buffer = makeXlsx([['A']]);
    await expect(readWorkbook('data.txt', buffer)).rejects.toMatchObject({
      code: 'FILE_TYPE_UNSUPPORTED',
    });
  });
});

describe('readWorkbook(.csv)', () => {
  it('parses a simple CSV', async () => {
    const csv = 'Name,Amount,Date\nAman,100,2026-01-01\nRahul,200,2026-01-02\n';
    const buffer = new TextEncoder().encode(csv).buffer;
    const wb = await readWorkbook('test.csv', buffer);
    expect(wb.fileType).toBe('csv');
    expect(wb.sheetCount).toBe(1);
    expect(wb.sheets[0]?.rowCount).toBe(3);
  });

  it('preserves leading zeros in phone-like strings', async () => {
    const csv = 'Phone\n09876543210\n';
    const buffer = new TextEncoder().encode(csv).buffer;
    const wb = await readWorkbook('test.csv', buffer);
    const cell = wb.sheets[0]?.cells.find((c) => c.row === 2 && c.col === 1);
    expect(cell?.value).toBe('09876543210');
  });
});