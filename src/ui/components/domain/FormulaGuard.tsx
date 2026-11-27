import type { DivideByZero } from '@core/types';
import { Label } from '@ui/components/primitives/Label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ui/components/primitives/Select';

export interface FormulaGuardProps {
  readonly value: DivideByZero;
  readonly onChange: (v: DivideByZero) => void;
}

export function FormulaGuard({ value, onChange }: FormulaGuardProps): JSX.Element {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">Divide-by-zero</Label>
      <Select value={value} onValueChange={(v) => onChange(v as DivideByZero)}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="blank">Return blank</SelectItem>
          <SelectItem value="NA">Return N/A</SelectItem>
          <SelectItem value="zero">Return 0</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}