import type { PivotCell, PivotConfig, PivotResult, TabularData } from '@core/types';

import { aggregate, type AggOp } from './aggregate';
import { groupBy } from './group';

export interface ComputePivotInput {
  readonly table: TabularData;
  readonly config: PivotConfig;
}

export function computePivot(input: ComputePivotInput): PivotResult | null {
  const { table, config } = input;
  if (config.values.length === 0) return null;

  const spec = config.values[0];
  if (!spec) return null;
  const valueIdx = table.sourceColumnIds.indexOf(spec.columnId);
  if (valueIdx < 0) return null;

  const rowGroups = groupBy(table, config.rowKeys);
  const colGroups = groupBy(table, config.colKeys);

  const measureOp = spec.op as AggOp;
  const rowKeysArr = rowGroups.map((g) => g.key);
  const rowHeadersArr = rowGroups.map((g) => g.display);
  const colKeysArr = colGroups.map((g) => g.key);
  const colHeadersArr = colGroups.map((g) => g.display);

  const cells: PivotCell[][] = rowGroups.map((rowGroup) => {
    const rowIdxSet = new Set(rowGroup.rowIndexes);
    return colGroups.map((colGroup) => {
      const colIdxSet = new Set(colGroup.rowIndexes);
      const intersection = rowGroup.rowIndexes.filter(
        (i) => rowIdxSet.has(i) && colIdxSet.has(i),
      );
      const values = intersection.map((i) => {
        const row = table.rows[i];
        return row ? row[valueIdx] ?? null : null;
      });
      return { value: aggregate(values, measureOp) };
    });
  });

  const rowTotals: PivotCell[] = rowGroups.map((rowGroup) => {
    const values = rowGroup.rowIndexes.map((i) => {
      const row = table.rows[i];
      return row ? row[valueIdx] ?? null : null;
    });
    return { value: aggregate(values, measureOp) };
  });

  const columnTotals: PivotCell[] = colGroups.map((colGroup) => {
    const values = colGroup.rowIndexes.map((i) => {
      const row = table.rows[i];
      return row ? row[valueIdx] ?? null : null;
    });
    return { value: aggregate(values, measureOp) };
  });

  const allValues = table.rows.map((r) => r[valueIdx] ?? null);
  const grandTotal: PivotCell = { value: aggregate(allValues, measureOp) };

  return {
    rowHeaders: rowHeadersArr,
    rowKeys: rowKeysArr,
    columnHeaders: colHeadersArr,
    columnKeys: colKeysArr,
    cells,
    rowTotals,
    columnTotals,
    grandTotal,
    measureLabel: spec.columnId,
    measureOp: spec.op as PivotResult['measureOp'],
    sourceRowCount: table.rows.length,
  };
}

export function autoPivotConfig(
  table: TabularData,
  contract: Readonly<Record<string, string>>,
): PivotConfig {
  const rowKeys: string[] = [];
  const values: PivotConfig['values'][number][] = [];

  for (let i = 0; i < table.sourceColumnIds.length; i++) {
    const colId = table.sourceColumnIds[i] ?? '';
    const role = contract[colId];
    if (role && (role === 'time.date' || role === 'org.branch' || role === 'product.category' || role === 'person.name')) {
      if (rowKeys.length < 2) rowKeys.push(colId);
    }
    if (role && role.startsWith('metric.') && values.length === 0) {
      values.push({ columnId: colId, op: 'sum' });
    }
  }

  return { rowKeys, colKeys: [], values };
}