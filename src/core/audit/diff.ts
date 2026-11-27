export interface CellDiff {
  readonly row: number;
  readonly col: number;
  readonly before: unknown;
  readonly after: unknown;
}

/**
 * Produces a cell-level diff between two value grids of the same dimensions.
 * Used by the audit preview UI and by the Change Log sheet in exports.
 */
export function diffCells(
  before: ReadonlyArray<ReadonlyArray<unknown>>,
  after: ReadonlyArray<ReadonlyArray<unknown>>,
): ReadonlyArray<CellDiff> {
  const out: CellDiff[] = [];
  const rowCount = Math.max(before.length, after.length);

  for (let r = 0; r < rowCount; r++) {
    const bRow = before[r] ?? [];
    const aRow = after[r] ?? [];
    const colCount = Math.max(bRow.length, aRow.length);
    for (let c = 0; c < colCount; c++) {
      const bVal = bRow[c];
      const aVal = aRow[c];
      if (!sameValue(bVal, aVal)) {
        out.push({ row: r + 1, col: c + 1, before: bVal, after: aVal });
      }
    }
  }
  return out;
}

function sameValue(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a === null && b === undefined) return true;
  if (a === undefined && b === null) return true;
  return false;
}

export interface DiffSummary {
  readonly totalChanges: number;
  readonly byColumn: Readonly<Record<number, number>>;
  readonly sampleRows: ReadonlyArray<number>;
}

export function summarizeDiff(diffs: ReadonlyArray<CellDiff>): DiffSummary {
  const byColumn: Record<number, number> = {};
  const sample = new Set<number>();
  for (const diff of diffs) {
    byColumn[diff.col] = (byColumn[diff.col] ?? 0) + 1;
    if (sample.size < 10) sample.add(diff.row);
  }
  return {
    totalChanges: diffs.length,
    byColumn,
    sampleRows: Array.from(sample).sort((a, b) => a - b),
  };
}