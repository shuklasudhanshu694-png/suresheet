import type { CellValue, RawCell } from '@core/types';

/**
 * Detects candidate header rows in a sheet using a scoring heuristic.
 * Returns row numbers (1-based) sorted by descending score.
 *
 * Heuristic — score per row:
 *   +3  majority of cells are non-numeric strings
 *   +2  no empty cells in the used range
 *   +2  all cells unique
 *   +1  contains typical header tokens (id, name, date, amount, total, ...)
 *   -5  majority of cells are numeric (looks like data)
 */

const HEADER_TOKENS = [
  'id', 'name', 'date', 'amount', 'total', 'price', 'qty', 'quantity',
  'product', 'customer', 'status', 'code', 'email', 'phone', 'city',
  'branch', 'category', 'month', 'year', 'rate', 'value', 'salary',
  'marks', 'class', 'subject', 'designation', 'department',
] as const;

export interface HeaderCandidate {
  readonly row: number;
  readonly score: number;
  readonly reasons: ReadonlyArray<string>;
}

function cellIsNonEmpty(v: CellValue | undefined): v is CellValue {
  return v !== undefined && v !== null && v !== '';
}

function isNumeric(v: CellValue): boolean {
  if (typeof v === 'number') return true;
  if (typeof v === 'string') {
    return /^-?\d+(?:\.\d+)?$/.test(v.trim());
  }
  return false;
}

function isNonNumericString(v: CellValue): boolean {
  return typeof v === 'string' && !isNumeric(v);
}

function scoreRow(
  row: number,
  valuesByCol: ReadonlyMap<number, CellValue>,
  columnCount: number,
): HeaderCandidate {
  const reasons: string[] = [];
  let score = 0;

  const present = Array.from({ length: columnCount }, (_, i) => valuesByCol.get(i + 1));
  const nonEmpty = present.filter(cellIsNonEmpty);
  if (nonEmpty.length === 0) {
    return { row, score: -100, reasons: ['empty row'] };
  }

  const numericCount = nonEmpty.filter(isNumeric).length;
  const stringCount = nonEmpty.filter(isNonNumericString).length;

  if (stringCount > nonEmpty.length / 2) {
    score += 3;
    reasons.push('majority strings');
  }
  if (numericCount > nonEmpty.length / 2) {
    score -= 5;
    reasons.push('majority numeric');
  }
  if (nonEmpty.length === columnCount) {
    score += 2;
    reasons.push('no gaps');
  }
  const distinct = new Set(nonEmpty.map((v) => String(v)));
  if (distinct.size === nonEmpty.length && nonEmpty.length > 1) {
    score += 2;
    reasons.push('all unique');
  }
  const lower = nonEmpty
    .filter((v): v is string => typeof v === 'string')
    .map((v) => v.trim().toLowerCase());
  if (lower.some((v) => HEADER_TOKENS.includes(v as (typeof HEADER_TOKENS)[number]))) {
    score += 1;
    reasons.push('header token match');
  }

  return { row, score, reasons };
}

export function detectHeaderCandidates(
  cells: ReadonlyArray<RawCell>,
  rowCount: number,
  columnCount: number,
): ReadonlyArray<HeaderCandidate> {
  const rowMap = new Map<number, Map<number, CellValue>>();
  for (const cell of cells) {
    if (cell.row > 10) continue; // headers live in the top region
    let m = rowMap.get(cell.row);
    if (!m) {
      m = new Map<number, CellValue>();
      rowMap.set(cell.row, m);
    }
    m.set(cell.col, cell.value);
  }

  const candidates: HeaderCandidate[] = [];
  const inspectRows = Math.min(rowCount, 10);
  for (let r = 1; r <= inspectRows; r++) {
    const valuesByCol = rowMap.get(r) ?? new Map<number, CellValue>();
    const scored = scoreRow(r, valuesByCol, columnCount);
    if (scored.score > -50) candidates.push(scored);
  }

  return candidates.sort((a, b) => b.score - a.score);
}