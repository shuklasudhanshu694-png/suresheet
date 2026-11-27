import { Trash2 } from 'lucide-react';

import type { ColumnProfile, FormattingRule } from '@core/types';
import { Badge } from '@ui/components/primitives/Badge';
import { Button } from '@ui/components/primitives/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@ui/components/primitives/Select';

import { ThresholdEditor } from './ThresholdEditor';

export interface FormattingRuleEditorProps {
  readonly rules: ReadonlyArray<FormattingRule>;
  readonly profiles: ReadonlyArray<ColumnProfile>;
  readonly onChange: (rules: ReadonlyArray<FormattingRule>) => void;
}

export function FormattingRuleEditor({ rules, profiles, onChange }: FormattingRuleEditorProps): JSX.Element {
  const update = (index: number, patch: Partial<FormattingRule>): void => {
    const next = rules.map((r, i) => (i === index ? { ...r, ...patch } : r));
    onChange(next);
  };
  const remove = (index: number): void => onChange(rules.filter((_, i) => i !== index));

  return (
    <div className="space-y-3">
      {rules.length === 0 ? (
        <p className="text-sm text-muted-foreground">No formatting rules yet.</p>
      ) : null}
      {rules.map((rule, i) => {
        const profile = profiles.find((p) => p.columnId === rule.columnId);
        return (
          <div key={`${rule.columnId}-${i}`} className="rounded border bg-card p-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{rule.kind}</Badge>
                <span className="text-sm font-medium">{profile?.header ?? rule.columnId}</span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                aria-label={`Remove rule for ${profile?.header ?? rule.columnId}`}
                onClick={() => remove(i)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {rule.kind === 'threshold' ? (
              <div className="mt-3 space-y-2">
                <div className="flex gap-2">
                  <Select
                    value={rule.direction}
                    onValueChange={(v) => update(i, { direction: v as FormattingRule['direction'] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high_good">High is good</SelectItem>
                      <SelectItem value="high_bad">High is bad</SelectItem>
                      <SelectItem value="none">Neutral</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={rule.palette}
                    onValueChange={(v) => update(i, { palette: v as FormattingRule['palette'] })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="red_green">Red/green</SelectItem>
                      <SelectItem value="color_blind_safe">Color-blind safe</SelectItem>
                      <SelectItem value="monochrome">Monochrome</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <ThresholdEditor
                  thresholds={rule.thresholds}
                  onChange={(next) => update(i, { thresholds: next })}
                />
              </div>
            ) : null}

            {rule.kind === 'status' || rule.kind === 'date' || rule.kind === 'duplicate' ? (
              <p className="mt-2 text-xs text-muted-foreground">
                {rule.kind === 'status' && 'Green: paid/present/pass. Amber: pending/due. Red: cancelled/fail/overdue.'}
                {rule.kind === 'date' && 'Red: past. Amber: due soon. No color: healthy.'}
                {rule.kind === 'duplicate' && 'Amber on duplicate values in the same column.'}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}