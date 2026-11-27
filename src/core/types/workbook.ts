/**
 * Raw workbook — the parsed but not-yet-understood representation of a file.
 * Produced by parsing/*, consumed by profiling/* and detection routines.
 *
 * This type must be JSON-serializable (it crosses the worker boundary).
 */

export type CellValue = string | number | boolean | Date | null;

export interface RawCell {
  readonly row: number;
  readonly col: number;
  readonly value: CellValue;
  readonly formula?: string;
  readonly type?: 'number' | 'string' | 'boolean' | 'date' | 'error' | 'empty';
  readonly error?: string;
  readonly styleId?: number;
}

export interface MergedRange {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

export interface RawSheet {
  readonly name: string;
  readonly index: number;
  readonly hidden: boolean;
  readonly veryHidden: boolean;
  readonly rowCount: number;
  readonly columnCount: number;
  readonly cells: ReadonlyArray<RawCell>;
  readonly merges: ReadonlyArray<MergedRange>;
  readonly hiddenRows: ReadonlyArray<number>;
  readonly hiddenCols: ReadonlyArray<number>;
  readonly headerCandidates: ReadonlyArray<number>;
}

export interface RawWorkbook {
  readonly fileName: string;
  readonly fileSize: number;
  readonly fileHash: string;
  readonly fileType: 'xlsx' | 'xls' | 'csv';
  readonly sheetCount: number;
  readonly sheets: ReadonlyArray<RawSheet>;
  readonly dateSystem: 1900 | 1904;
  readonly hasMacros: boolean;
  readonly isPasswordProtected: boolean;
  readonly activeSheetIndex: number;
}

export interface ParsedWorkbookSummary {
  readonly fileName: string;
  readonly sheetNames: ReadonlyArray<string>;
  readonly totalRows: number;
  readonly totalCells: number;
  readonly hasMacros: boolean;
  readonly isPasswordProtected: boolean;
}