import { Input } from '@ui/components/primitives/Input';
import { Label } from '@ui/components/primitives/Label';

export interface ThresholdEditorProps {
  readonly thresholds: Readonly<Record<string, number>>;
  readonly onChange: (next: Record<string, number>) => void;
}

const FIELDS = [
  { key: 'warn', label: 'Warn below/above', hint: 'Amber when crossing this' },
  { key: 'fail', label: 'Fail below/above', hint: 'Red when crossing this' },
];

export function ThresholdEditor({ thresholds, onChange }: ThresholdEditorProps): JSX.Element {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {FIELDS.map((f) => (
        <div key={f.key} className="space-y-1">
          <Label htmlFor={`th-${f.key}`} className="text-xs">
            {f.label}
          </Label>
          <Input
            id={`th-${f.key}`}
            type="number"
            value={thresholds[f.key] ?? ''}
            onChange={(e) => {
              const val = e.currentTarget.value;
              const next = { ...thresholds };
              if (val === '') delete next[f.key];
              else next[f.key] = Number(val);
              onChange(next);
            }}
            className="h-8 text-xs"
            placeholder="—"
          />
          <p className="text-2xs text-muted-foreground">{f.hint}</p>
        </div>
      ))}
    </div>
  );
}