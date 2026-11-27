import type { CellValue, LogInput } from '@core/types';

export interface SplitAgeDobConfig {
  readonly columnIndex: number;
  readonly referenceDate: Date;
}

export function splitAgeDob(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  config: SplitAgeDobConfig,
): { rows: ReadonlyArray<ReadonlyArray<CellValue>>; audit: ReadonlyArray<LogInput> } {
  const audit: LogInput[] = [];

  const out = rows.map((row, rowIdx) =>
    row.map((cell, colIdx) => {
      if (colIdx !== config.columnIndex) return cell;
      if (typeof cell === 'number' && Number.isInteger(cell) && cell >= 0 && cell <= 120) {
        const dob = new Date(config.referenceDate);
        dob.setFullYear(dob.getFullYear() - cell);
        audit.push({
          step: 'clean',
          rule: 'clean.agedob.convert',
          columnId: `col-${colIdx}`,
          rowIndex: rowIdx + 1,
          before: cell,
          after: dob.toISOString(),
          reason: 'Age converted to approximate DOB',
        });
        return dob;
      }
      return cell;
    }),
  );

  return { rows: out, audit };
}