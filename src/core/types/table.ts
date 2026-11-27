import type { CellValue, InferredType } from '@core/types';

/**
 * Tabular representation of a sheet after the header row is confirmed.
 * This is what transforms, tools, and the writer operate on.
 */
export interface TabularData {
  readonly headers: ReadonlyArray<string>;
  readonly sourceColumnIds: ReadonlyArray<string>;
  readonly rows: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly rowNumbers: ReadonlyArray<number>;
  readonly columnTypes: ReadonlyArray<InferredType>;
}

export interface PivotCell {
  readonly value: number | string | null;
}

export interface PivotResult {
  readonly rowHeaders: ReadonlyArray<string>;
  readonly rowKeys: ReadonlyArray<string>;
  readonly columnHeaders: ReadonlyArray<string>;
  readonly columnKeys: ReadonlyArray<string>;
  readonly cells: ReadonlyArray<ReadonlyArray<PivotCell>>;
  readonly rowTotals: ReadonlyArray<PivotCell>;
  readonly columnTotals: ReadonlyArray<PivotCell>;
  readonly grandTotal: PivotCell;
  readonly measureLabel: string;
  readonly measureOp: 'sum' | 'count' | 'avg' | 'min' | 'max' | 'count_distinct';
  readonly sourceRowCount: number;
}

export interface CleaningSummary {
  readonly originalRows: number;
  readonly finalRows: number;
  readonly transformedCells: number;
  readonly duplicateRowsRemoved: number;
}

export interface FormulasSummary {
  readonly addedColumns: ReadonlyArray<{ readonly name: string; readonly type: InferredType }>;
  readonly computedCells: number;
}

export interface ToolResults {
  readonly cleanedTable: TabularData;
  readonly cleaning: CleaningSummary;
  readonly formulas: FormulasSummary;
  readonly pivot: PivotResult | null;
  readonly auditCount: number;
}