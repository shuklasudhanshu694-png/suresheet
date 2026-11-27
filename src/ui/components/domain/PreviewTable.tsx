import type { CellValue } from '@core/types';

export interface PreviewTableProps {
  readonly headers: ReadonlyArray<string>;
  readonly rows: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly maxRows?: number;
}

export function PreviewTable({ headers, rows, maxRows = 50 }: PreviewTableProps): JSX.Element {
  const visible = rows.slice(0, maxRows);

  return (
    <div className="overflow-x-auto rounded border">
      <table className="w-full text-xs">
        <thead className="bg-muted">
          <tr>
            {headers.map((h, i) => (
              <th key={i} className="whitespace-nowrap p-2 text-left font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {visible.map((row, i) => (
            <tr key={i} className="border-t">
              {row.map((cell, j) => (
                <td key={j} className="whitespace-nowrap p-2 font-mono">
                  {format(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > maxRows ? (
        <p className="border-t p-2 text-xs text-muted-foreground">
          Showing {maxRows} of {rows.length.toLocaleString()} rows
        </p>
      ) : null}
    </div>
  );
}

function format(v: CellValue): string {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return String(v);
}