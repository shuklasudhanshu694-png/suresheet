import type {
  CellValue,
  ColumnProfile,
  RawCell,
  RawSheet,
  RoleCandidate,
} from '@core/types';

import { matchRoles } from '../roles/roleMatcher';

import { computeCardinality } from './cardinality';
import { inferType } from './inferType';
import { sampleValues } from './sampleValues';
import { scanPII } from './scanPII';

export interface ProfileInput {
  readonly columnId: string;
  readonly header: string;
  readonly rawIndex: number;
  readonly values: ReadonlyArray<{ row: number; value: CellValue }>;
  readonly totalRows: number;
}

export function profileColumn(input: ProfileInput): ColumnProfile {
  const { columnId, header, rawIndex, values, totalRows } = input;

  const inferredType = inferType(values);
  const cardinality = computeCardinality(values);
  const samples = sampleValues(values, 20);
  const piiFlags = scanPII(samples);

  const candidateRoles: ReadonlyArray<RoleCandidate> = matchRoles({
    header,
    inferredType,
    samples,
    cardinality,
  });

  const nonNullCount = values.length;
  const nullCount = Math.max(0, totalRows - nonNullCount);

  return {
    columnId,
    header,
    rawIndex,
    inferredType,
    cardinality,
    nullCount,
    nonNullCount,
    sampleValues: samples.map((s) => s.value),
    candidateRoles,
    piiFlags,
    isPotentialKey: cardinality === nonNullCount && cardinality > 5,
  };
}

export interface ProfileSheetInput {
  readonly sheet: RawSheet;
  readonly headerRow: number;
}

/**
 * Profiles every column in a sheet given the confirmed header row.
 * Header cells are excluded from the data profile.
 */
export function profileSheet(input: ProfileSheetInput): ReadonlyArray<ColumnProfile> {
  const { sheet, headerRow } = input;
  const columnIndex = buildColumnIndex(sheet.cells);
  const headers = extractHeaders(sheet, headerRow, columnIndex);
  const totalRows = Math.max(0, sheet.rowCount - headerRow);

  const profiles: ColumnProfile[] = [];
  for (let col = 1; col <= sheet.columnCount; col++) {
    const values = (columnIndex.get(col) ?? []).filter((v) => v.row > headerRow);
    const header = headers[col - 1] ?? `Column ${col}`;
    profiles.push(
      profileColumn({
        columnId: `col-${col - 1}`,
        header,
        rawIndex: col - 1,
        values,
        totalRows,
      }),
    );
  }
  return profiles;
}

export function buildColumnIndex(
  cells: ReadonlyArray<RawCell>,
): Map<number, Array<{ row: number; value: CellValue }>> {
  const index = new Map<number, Array<{ row: number; value: CellValue }>>();
  for (const cell of cells) {
    let list = index.get(cell.col);
    if (!list) {
      list = [];
      index.set(cell.col, list);
    }
    list.push({ row: cell.row, value: cell.value });
  }
  for (const list of index.values()) list.sort((a, b) => a.row - b.row);
  return index;
}

function extractHeaders(
  sheet: RawSheet,
  headerRow: number,
  columnIndex: ReadonlyMap<number, ReadonlyArray<{ row: number; value: CellValue }>>,
): string[] {
  const headers: string[] = [];
  for (let col = 1; col <= sheet.columnCount; col++) {
    const values = columnIndex.get(col) ?? [];
    const headerCell = values.find((v) => v.row === headerRow);
    if (headerCell && headerCell.value !== null && headerCell.value !== undefined) {
      headers.push(String(headerCell.value).trim() || `Column ${col}`);
    } else {
      headers.push(`Column ${col}`);
    }
  }
  return headers;
}