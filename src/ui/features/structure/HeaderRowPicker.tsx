import { useMemo } from 'react';

import type { RawSheet } from '@core/types';

export interface HeaderRowPickerProps {
  readonly sheet: RawSheet;
  readonly value: number | null;
  readonly onChange: (row: number) => void;
}

const PREVIEW_ROWS = 10;

interface PreviewRow {
  readonly rowNumber: number;
  readonly cells: ReadonlyArray<string>;
  readonly isEmpty: boolean;
}

function buildPreview(sheet: RawSheet): ReadonlyArray<PreviewRow> {
  const map = new Map<number, string[]>();
  for (const cell of sheet.cells) {
    if (cell.row > PREVIEW_ROWS) continue;
    let arr = map.get(cell.row);
    if (!arr) {
      arr = [];
      map.set(cell.row, arr);
    }
    while (arr.length < cell.col - 1) arr.push('');
    arr[cell.col - 1] = String(cell.value);
  }
  const rows: PreviewRow[] = [];
  for (let r = 1; r <= PREVIEW_ROWS; r++) {
    const cells = map.get(r) ?? [];
    const isEmpty = cells.every((c) => !c || c.trim() === '');
    rows.push({ rowNumber: r, cells, isEmpty });
  }
  return rows;
}

export function HeaderRowPicker({ sheet, value, onChange }: HeaderRowPickerProps): JSX.Element {
  const preview = useMemo(() => buildPreview(sheet), [sheet]);
  const suggested = sheet.headerCandidates[0];
  const columns = Math.min(sheet.columnCount, 8);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Choose the header row</h3>
        {typeof suggested === 'number' ? (
          <span className="text-xs text-muted-foreground">
            Suggested: row {suggested}
          </span>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="w-14 p-2 text-left font-medium">Row</th>
              {Array.from({ length: columns }, (_, i) => (
                <th key={i} className="p-2 text-left font-medium text-muted-foreground">
                  Col {i + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.map((row) => {
              const selected = row.rowNumber === value;
              const isSuggested = row.rowNumber === suggested;

              return (
                <tr
                  key={row.rowNumber}
                  onClick={() => onChange(row.rowNumber)}
                  className={[
                    'cursor-pointer border-b last:border-b-0',
                    selected ? 'bg-primary/5' : 'hover:bg-accent/50',
                    row.isEmpty ? 'opacity-40' : '',
                  ].join(' ')}
                >
                  <td className="p-2">
                    <button
                      type="button"
                      aria-label={`Select row ${row.rowNumber}`}
                      aria-pressed={selected}
                      onClick={(e) => {
                        e.stopPropagation();
                        onChange(row.rowNumber);
                      }}
                      className={[
                        'flex h-6 w-6 items-center justify-center rounded-full text-2xs font-semibold',
                        selected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground',
                      ].join(' ')}
                    >
                      {row.rowNumber}
                    </button>
                  </td>
                  {Array.from({ length: columns }, (_, i) => (
                    <td key={i} className="truncate p-2 font-mono">
                      {row.cells[i] ?? ''}
                    </td>
                  ))}
                  <td className="p-2">
                    {isSuggested ? (
                      <span className="rounded bg-success/20 px-1.5 py-0.5 text-2xs text-success-foreground">
                        suggested
                      </span>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}