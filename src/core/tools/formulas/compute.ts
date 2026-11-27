import type { CellValue, DataContract, FormulasConfig, InferredType, LogInput, TabularData } from '@core/types';

import { applyDivideGuard, safeAdd } from './guards';

export interface ComputeInput {
  readonly table: TabularData;
  readonly config: FormulasConfig;
  readonly contract: DataContract;
}

export interface ComputeOutput {
  readonly table: TabularData;
  readonly audit: ReadonlyArray<LogInput>;
  readonly addedColumns: ReadonlyArray<{ name: string; type: InferredType }>;
}

export function computeFormulas(input: ComputeInput): ComputeOutput {
  const { table, config, contract } = input;

  const headers = [...table.headers];
  const columnIds = [...table.sourceColumnIds];
  const columnTypes = [...table.columnTypes];
  const audit: LogInput[] = [];
  const addedColumns: Array<{ name: string; type: InferredType }> = [];

  const rows: CellValue[][] = table.rows.map((r) => [...r]);

  const indexOf = (columnId: string): number =>
    columnIds.findIndex((c) => c === columnId);

  for (const col of config.calculatedColumns) {
    const inputIdxs = col.inputs.map(indexOf);
    if (inputIdxs.some((i) => i < 0)) continue;

    const newColIdx = headers.length;
    headers.push(col.name);
    columnIds.push(`calc-${col.id}`);
    columnTypes.push('number');
    addedColumns.push({ name: col.name, type: 'number' });

    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!row) continue;
      const inputs = inputIdxs.map((i) => row[i]);

      let value: CellValue = null;
      switch (col.kind) {
        case 'sum':
          value = safeAdd(inputs);
          break;
        case 'difference': {
          const a = inputs[0];
          const b = inputs[1];
          if (typeof a === 'number' && typeof b === 'number') value = a - b;
          break;
        }
        case 'product': {
          let prod = 1;
          let valid = true;
          for (const v of inputs) {
            if (typeof v === 'number') prod *= v;
            else valid = false;
          }
          value = valid ? prod : null;
          break;
        }
        case 'ratio': {
          const a = inputs[0];
          const b = inputs[1];
          if (typeof a === 'number' && typeof b === 'number') {
            const guard = col.divideByZero ?? contract.semantics.divideByZero ?? 'blank';
            value = applyDivideGuard(a, b, guard);
          }
          break;
        }
        case 'percent': {
          const a = inputs[0];
          const b = inputs[1];
          if (typeof a === 'number' && typeof b === 'number') {
            const guard = col.divideByZero ?? contract.semantics.divideByZero ?? 'blank';
            const ratio = applyDivideGuard(a, b, guard);
            value = typeof ratio === 'number' ? ratio * 100 : ratio;
          }
          break;
        }
        case 'date_diff': {
          const a = inputs[0];
          const b = inputs[1];
          if (a instanceof Date && b instanceof Date) {
            value = Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
          }
          break;
        }
      }

      row[newColIdx] = value;
      audit.push({
        step: 'formulas',
        rule: `formulas.${col.kind}`,
        columnId: `calc-${col.id}`,
        rowIndex: r + 1,
        before: null,
        after: value,
        reason: `Computed ${col.name}`,
      });
    }
  }

  return {
    table: {
      headers,
      sourceColumnIds: columnIds,
      rows,
      rowNumbers: table.rowNumbers,
      columnTypes,
    },
    audit,
    addedColumns,
  };
}