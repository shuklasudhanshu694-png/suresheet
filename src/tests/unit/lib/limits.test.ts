import { describe, expect, it } from 'vitest';

import { checkFileSize, checkRowCount, checkColumnCount, checkSheetCount, formatBytes } from '@lib/limits';
import type { Limits } from '@lib/limits';

const LIMITS: Limits = {
  fileSizeBytes: 50 * 1024 * 1024,
  fileSizeWarnBytes: 10 * 1024 * 1024,
  rowCount: 500_000,
  rowCountWarn: 100_000,
  columnCount: 500,
  sheetCount: 20,
  cellLength: 32_767,
  cardinalityWarn: 200,
  cardinalityPieBlock: 20,
  recipeCount: 200,
  auditEntriesInMemory: 100_000,
};

describe('checkFileSize', () => {
  it('accepts a small file', () => {
    expect(checkFileSize(1000, LIMITS)).toEqual({ ok: true });
  });
  it('warns on a medium file', () => {
    const r = checkFileSize(15 * 1024 * 1024, LIMITS);
    expect(r.ok).toBe(true);
    expect(r.ok && r.warn).toContain('15.0 MB');
  });
  it('rejects an oversized file', () => {
    const r = checkFileSize(100 * 1024 * 1024, LIMITS);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toBe('FILE_TOO_LARGE');
  });
  it('rejects empty file', () => {
    const r = checkFileSize(0, LIMITS);
    expect(r.ok).toBe(false);
  });
});

describe('checkRowCount', () => {
  it('accepts normal row counts', () => {
    expect(checkRowCount(5000, LIMITS)).toEqual({ ok: true });
  });
  it('warns at 200k', () => {
    const r = checkRowCount(200_000, LIMITS);
    expect(r.ok).toBe(true);
    expect(r.ok && r.warn).toBeDefined();
  });
  it('rejects beyond limit', () => {
    expect(checkRowCount(1_000_000, LIMITS).ok).toBe(false);
  });
});

describe('checkColumnCount / checkSheetCount', () => {
  it('rejects too many columns', () => {
    expect(checkColumnCount(1000, LIMITS).ok).toBe(false);
  });
  it('rejects empty workbook', () => {
    expect(checkSheetCount(0, LIMITS).ok).toBe(false);
  });
  it('accepts normal workbook', () => {
    expect(checkSheetCount(3, LIMITS).ok).toBe(true);
  });
});

describe('formatBytes', () => {
  it('formats B, KB, MB, GB', () => {
    expect(formatBytes(500)).toBe('500 B');
    expect(formatBytes(1024)).toBe('1.0 KB');
    expect(formatBytes(1024 * 1024)).toBe('1.0 MB');
    expect(formatBytes(1024 * 1024 * 1024)).toBe('1.00 GB');
  });
});