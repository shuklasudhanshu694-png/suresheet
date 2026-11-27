import type { DataContract, RawWorkbook } from '@core/types';

import { fingerprintOf } from '@lib/hash';

export interface SchemaFingerprint {
  readonly version: 1;
  readonly sheetName: string;
  readonly columns: ReadonlyArray<{
    readonly header: string;
    readonly inferredType: string;
  }>;
  readonly hash: string;
}

/**
 * Build a schema fingerprint from the currently loaded workbook + contract.
 * The fingerprint is intentionally limited to *structure*, not data,
 * so it can be compared against future files without reading values.
 */
export function buildFingerprint(
  workbook: RawWorkbook,
  contract: DataContract,
): SchemaFingerprint {
  const sheet = workbook.sheets.find((s) => s.name === contract.sheetName);
  const headerRow = contract.headerRow;

  const columns: Array<{ header: string; inferredType: string }> = [];
  if (sheet) {
    const headerCells = sheet.cells.filter((c) => c.row === headerRow);
    for (const cell of headerCells) {
      columns.push({
        header: String(cell.value).trim().toLowerCase(),
        inferredType: cell.type ?? 'string',
      });
    }
  }

  return {
    version: 1,
    sheetName: contract.sheetName,
    columns,
    hash: '',
  };
}

export async function hashFingerprint(fp: Omit<SchemaFingerprint, 'hash'>): Promise<SchemaFingerprint> {
  const hash = await fingerprintOf({
    sheetName: fp.sheetName,
    columns: fp.columns.map((c) => ({ header: c.header, type: c.inferredType })),
  });
  return { ...fp, hash };
}

export interface FingerprintMatch {
  readonly status: 'match' | 'drift' | 'unknown';
  readonly missingColumns: ReadonlyArray<string>;
  readonly extraColumns: ReadonlyArray<string>;
  readonly typeChanges: ReadonlyArray<{ header: string; from: string; to: string }>;
}

/**
 * Compare the recipe's fingerprint against a new file's fingerprint.
 * A match requires exact column headers (in any order) and matching types.
 */
export function compareFingerprints(
  saved: SchemaFingerprint,
  current: SchemaFingerprint,
): FingerprintMatch {
  const savedMap = new Map(saved.columns.map((c) => [c.header, c.inferredType]));
  const currentMap = new Map(current.columns.map((c) => [c.header, c.inferredType]));

  const missing: string[] = [];
  const extra: string[] = [];
  const typeChanges: Array<{ header: string; from: string; to: string }> = [];

  for (const [header, type] of savedMap) {
    const cur = currentMap.get(header);
    if (cur === undefined) {
      missing.push(header);
    } else if (cur !== type) {
      typeChanges.push({ header, from: type, to: cur });
    }
  }
  for (const header of currentMap.keys()) {
    if (!savedMap.has(header)) extra.push(header);
  }

  const status: FingerprintMatch['status'] =
    missing.length === 0 && extra.length === 0 && typeChanges.length === 0 ? 'match' : 'drift';

  return { status, missingColumns: missing, extraColumns: extra, typeChanges };
}