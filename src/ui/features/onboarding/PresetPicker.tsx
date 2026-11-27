import type { PresetId } from '@core/types';

interface PresetOption {
  readonly id: PresetId;
  readonly label: string;
  readonly description: string;
  readonly emoji: string;
}

const PRESETS: ReadonlyArray<PresetOption> = [
  { id: 'custom', label: 'Custom', description: 'Any tabular file — no assumptions', emoji: '🧩' },
  { id: 'retailSales', label: 'Retail Sales', description: 'Sales, products, customers', emoji: '🛒' },
  { id: 'schoolMarks', label: 'School Marks', description: 'Students, subjects, marks', emoji: '📚' },
  { id: 'attendance', label: 'Attendance', description: 'People, dates, present/absent', emoji: '✅' },
  { id: 'payroll', label: 'Payroll', description: 'Employees, salary, deductions', emoji: '💼' },
  { id: 'inventory', label: 'Inventory', description: 'SKU, stock, reorder', emoji: '📦' },
  { id: 'expenses', label: 'Expenses', description: 'Dates, categories, vendors', emoji: '🧾' },
  { id: 'invoices', label: 'Invoices', description: 'Customers, due dates, taxes', emoji: '📄' },
  { id: 'leadsCRM', label: 'Leads / CRM', description: 'Contacts, sources, value', emoji: '📞' },
  { id: 'library', label: 'Library', description: 'Books, members, due dates', emoji: '📖' },
  { id: 'survey', label: 'Survey', description: 'Respondents, answers, scales', emoji: '📋' },
];

export interface PresetPickerProps {
  readonly value: PresetId;
  readonly onChange: (id: PresetId) => void;
}

export function PresetPicker({ value, onChange }: PresetPickerProps): JSX.Element {
  return (
    <div
      role="radiogroup"
      aria-label="Choose a preset"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {PRESETS.map((preset) => {
        const selected = preset.id === value;
        return (
          <button
            key={preset.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(preset.id)}
            className={[
              'group relative flex items-start gap-3 rounded-xl border p-4 text-left transition-all duration-200',
              selected
                ? 'border-primary bg-primary/5 shadow-card-hover ring-2 ring-primary/30'
                : 'border-border/60 bg-card hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card-hover',
            ].join(' ')}
          >
            <span className="text-2xl" aria-hidden="true">
              {preset.emoji}
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold">{preset.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{preset.description}</p>
            </div>
            {selected ? (
              <span
                aria-hidden="true"
                className="absolute right-3 top-3 h-2 w-2 rounded-full bg-primary shadow-md shadow-primary/40"
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
