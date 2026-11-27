import { AppError } from '@lib/errors';
import type { CellValue, DataContract, InferredType, RawWorkbook, TabularData } from '@core/types';

/**
 * Extract a TabularData view from a parsed workbook according to the contract.
 * Row numbers are preserved (1-based) so the audit log can reference original rows.
 */
export function extractTable(
  workbook: RawWorkbook,
  contract: DataContract,
  columnTypes?: ReadonlyArray<InferredType>,
): TabularData {
  const sheet = workbook.sheets.find((s) => s.name === contract.sheetName);
  if (!sheet) {
    throw new AppError('SHEET_NOT_FOUND', `Sheet "${contract.sheetName}" not found`);
  }

  const cellsByRow = new Map<number, Map<number, CellValue>>();
  for (const cell of sheet.cells) {
    let m = cellsByRow.get(cell.row);
    if (!m) {
      m = new Map();
      cellsByRow.set(cell.row, m);
    }
    m.set(cell.col, cell.value);
  }

  const headerRowCells = cellsByRow.get(contract.headerRow) ?? new Map<number, CellValue>();
  const headers: string[] = [];
  const sourceColumnIds: string[] = [];
  for (let col = 1; col <= sheet.columnCount; col++) {
    const v = headerRowCells.get(col);
    headers.push(v !== undefined && v !== null && v !== '' ? String(v).trim() : `Column ${col}`);
    sourceColumnIds.push(`col-${col - 1}`);
  }

  const types: InferredType[] =
    columnTypes && columnTypes.length === headers.length
      ? columnTypes.slice()
      : headers.map(() => 'mixed' as InferredType);

  const rows: CellValue[][] = [];
  const rowNumbers: number[] = [];
  for (let r = contract.headerRow + 1; r <= sheet.rowCount; r++) {
    const rowMap = cellsByRow.get(r) ?? new Map<number, CellValue>();
    const row: CellValue[] = [];
    for (let col = 1; col <= sheet.columnCount; col++) {
      const v = rowMap.get(col);
      row.push(v === undefined ? null : v);
    }
    rows.push(row);
    rowNumbers.push(r);
  }

  return {
    headers,
    sourceColumnIds,
    rows,
    rowNumbers,
    columnTypes: types,
  };
}