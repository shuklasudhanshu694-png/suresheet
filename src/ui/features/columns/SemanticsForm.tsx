import type { CurrencyCode, DateFormat, Semantics } from '@core/types';
import { Label } from '@ui/components/primitives/Label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@ui/components/primitives/Select';

export interface SemanticsFormProps {
  readonly value: Semantics;
  readonly onChange: (next: Semantics) => void;
}

const DATE_FORMATS: ReadonlyArray<DateFormat> = [
  'unknown',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY-MM-DD',
  'DD-MM-YYYY',
  'MMM YYYY',
  'YYYY-MM',
];

const CURRENCIES: ReadonlyArray<CurrencyCode> = ['NONE', 'INR', 'USD', 'EUR', 'GBP', 'AED', 'OTHER'];

export function SemanticsForm({ value, onChange }: SemanticsFormProps): JSX.Element {
  const update = <K extends keyof Semantics>(key: K, v: Semantics[K]): void => {
    onChange({ ...value, [key]: v });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-base font-semibold">Data interpretation</h3>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="date-format" className="text-sm">Date format</Label>
          <Select
            value={value.dateFormat ?? 'unknown'}
            onValueChange={(v) => update('dateFormat', v as DateFormat)}
          >
            <SelectTrigger id="date-format">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DATE_FORMATS.map((f) => (
                <SelectItem key={f} value={f}>
                  {f === 'unknown' ? 'Auto-detect' : f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="currency" className="text-sm">Currency</Label>
          <Select
            value={value.currency ?? 'NONE'}
            onValueChange={(v) => update('currency', v as CurrencyCode)}
          >
            <SelectTrigger id="currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c === 'NONE' ? 'None' : c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="negative" className="text-sm">Negative values</Label>
          <Select
            value={value.negativeMeaning ?? 'unknown'}
            onValueChange={(v) => update('negativeMeaning', v as Semantics['negativeMeaning'])}
          >
            <SelectTrigger id="negative">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unknown">Not sure</SelectItem>
              <SelectItem value="loss">Loss</SelectItem>
              <SelectItem value="return">Return</SelectItem>
              <SelectItem value="discount">Discount</SelectItem>
              <SelectItem value="refund">Refund</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="zero" className="text-sm">Zero values</Label>
          <Select
            value={value.zeroMeaning ?? 'real_zero'}
            onValueChange={(v) => update('zeroMeaning', v as Semantics['zeroMeaning'])}
          >
            <SelectTrigger id="zero">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="real_zero">Real zero</SelectItem>
              <SelectItem value="not_sold">Not sold</SelectItem>
              <SelectItem value="not_entered">Not entered</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="blank" className="text-sm">Blank cells</Label>
          <Select
            value={value.blankPolicy ?? 'skip'}
            onValueChange={(v) => update('blankPolicy', v as Semantics['blankPolicy'])}
          >
            <SelectTrigger id="blank">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="skip">Skip in averages</SelectItem>
              <SelectItem value="zero">Treat as zero</SelectItem>
              <SelectItem value="NA">Treat as N/A</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="divide" className="text-sm">Divide-by-zero</Label>
          <Select
            value={value.divideByZero ?? 'blank'}
            onValueChange={(v) => update('divideByZero', v as Semantics['divideByZero'])}
          >
            <SelectTrigger id="divide">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="blank">Blank</SelectItem>
              <SelectItem value="NA">N/A</SelectItem>
              <SelectItem value="zero">Zero</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}