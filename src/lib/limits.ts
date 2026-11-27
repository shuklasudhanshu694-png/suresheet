export interface Limits {
  readonly fileSizeBytes: number;
  readonly fileSizeWarnBytes: number;
  readonly rowCount: number;
  readonly rowCountWarn: number;
  readonly columnCount: number;
  readonly sheetCount: number;
  readonly cellLength: number;
  readonly cardinalityWarn: number;
  readonly cardinalityPieBlock: number;
  readonly recipeCount: number;
  readonly auditEntriesInMemory: number;
}

export type LimitCheck =
  { readonly ok: true; readonly warn?: string } | { readonly ok: false; readonly error: string };

export function checkFileSize(sizeBytes: number, limits: Limits): LimitCheck {
  if (sizeBytes <= 0) return { ok: false, error: 'FILE_EMPTY' };
  if (sizeBytes > limits.fileSizeBytes) return { ok: false, error: 'FILE_TOO_LARGE' };
  if (sizeBytes > limits.fileSizeWarnBytes) {
    const sizeMb = (sizeBytes / (1024 * 1024)).toFixed(1);
    return { ok: true, warn: `This file is ${sizeMb} MB. Processing may take a while.` };
  }
  return { ok: true };
}

export function checkRowCount(rowCount: number, limits: Limits): LimitCheck {
  if (rowCount < 0) return { ok: false, error: 'RANGE_OUT_OF_BOUNDS' };
  if (rowCount > limits.rowCount) return { ok: false, error: 'FILE_TOO_LARGE' };
  if (rowCount > limits.rowCountWarn) {
    return {
      ok: true,
      warn: `This sheet has ${rowCount.toLocaleString()} rows. Processing will take longer than usual.`,
    };
  }
  return { ok: true };
}

export function checkColumnCount(columnCount: number, limits: Limits): LimitCheck {
  if (columnCount < 0) return { ok: false, error: 'RANGE_OUT_OF_BOUNDS' };
  if (columnCount > limits.columnCount) return { ok: false, error: 'FILE_TOO_LARGE' };
  return { ok: true };
}

export function checkSheetCount(sheetCount: number, limits: Limits): LimitCheck {
  if (sheetCount < 1) return { ok: false, error: 'FILE_EMPTY' };
  if (sheetCount > limits.sheetCount) return { ok: false, error: 'FILE_TOO_LARGE' };
  return { ok: true };
}

export function checkCellLength(length: number, limits: Limits): LimitCheck {
  if (length > limits.cellLength) return { ok: false, error: 'FILE_TOO_LARGE' };
  return { ok: true };
}

export function shouldWarnCardinality(distinct: number, limits: Limits): boolean {
  return distinct >= limits.cardinalityWarn;
}

export function isPieChartBlocked(distinct: number, limits: Limits): boolean {
  return distinct > limits.cardinalityPieBlock;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export const BUNDLE_BUDGETS_KB = {
  'vendor-shared': 150,
  'vendor-radix': 120,
  'vendor-icons': 40,
  'vendor-xlsx': 550,
  'vendor-exceljs': 950,
  'vendor-echarts': 950,
  'vendor-papaparse': 45,
  'vendor-dexie': 80,
} as const;

export const TOTAL_SHELL_BUDGET_KB = 350;
