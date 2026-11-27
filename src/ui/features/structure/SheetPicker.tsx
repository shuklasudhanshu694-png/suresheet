import type { RawWorkbook } from '@core/types';

export interface SheetPickerProps {
  readonly workbook: RawWorkbook;
  readonly value: string | null;
  readonly onChange: (name: string) => void;
}

export function SheetPicker({ workbook, value, onChange }: SheetPickerProps): JSX.Element {
  if (workbook.sheetCount <= 1) {
    return (
      <p className="text-sm text-muted-foreground">
        Using sheet: <strong>{workbook.sheets[0]?.name ?? '—'}</strong>
      </p>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold">Choose a sheet</h3>
      <div role="radiogroup" aria-label="Sheets" className="flex flex-wrap gap-2">
        {workbook.sheets.map((sheet) => {
          const selected = sheet.name === value;
          return (
            <button
              key={sheet.name}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(sheet.name)}
              className={[
                'rounded-md border px-3 py-1.5 text-sm transition-colors',
                selected
                  ? 'border-primary bg-primary/5 ring-2 ring-primary'
                  : 'border-border hover:bg-accent/50',
              ].join(' ')}
            >
              {sheet.name}
              <span className="ml-2 text-xs text-muted-foreground">
                {sheet.rowCount}×{sheet.columnCount}
              </span>
              {sheet.hidden ? (
                <span className="ml-2 rounded bg-warning/20 px-1.5 text-2xs text-warning-foreground">
                  hidden
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}