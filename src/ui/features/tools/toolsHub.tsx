import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import type { ToolConfigMap } from '@core/types';
import { useSessionStore } from '@store/sessionStore';
import { Button } from '@ui/components/primitives/Button';
import { Checkbox } from '@ui/components/primitives/Checkbox';

import { AutomationTool } from './AutomationTool';
import { ChartsTool } from './ChartsTool';
import { CleaningTool } from './CleaningTool';
import { FormattingTool } from './FormattingTool';
import { FormulasTool } from './FormulasTool';
import { PivotTool } from './PivotTool';

const TOOL_CARDS = [
  { id: 'cleaning' as const, label: '🧹 Data Cleaning', description: 'Trim, convert numbers, parse dates, dedupe.' },
  { id: 'formulas' as const, label: '🧮 Advanced Formulas', description: 'Calculated columns: sums, ratios, diffs.' },
  { id: 'pivot' as const, label: '📊 Pivot Summary', description: 'Totals by dimension.' },
  { id: 'formatting' as const, label: '🎨 Conditional Formatting', description: 'Auto red/amber/green.' },
  { id: 'charts' as const, label: '📈 Charts & Dashboard', description: 'Auto bar, line, pie + dashboard sheet.' },
  { id: 'automation' as const, label: '⚡ Automation (Recipes)', description: 'Save this setup for future files.' },
];

export function ToolsHub(): JSX.Element {
  const navigate = useNavigate();
  const contract = useSessionStore((s) => s.contract);
  const toolConfigs = useSessionStore((s) => s.toolConfigs);
  const setToolConfigs = useSessionStore((s) => s.setToolConfigs);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({
    cleaning: true,
    formulas: false,
    pivot: true,
    formatting: true,
    charts: true,
    automation: false,
  });

  if (!contract) return <Navigate to="/columns" replace />;

  const toggle = (id: string): void => setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleContinue = (): void => {
    const configs: ToolConfigMap = {
      ...(enabled.cleaning
        ? {
            cleaning: toolConfigs.cleaning ?? {
              trimText: [],
              caseFold: [],
              coerceNumbers: [],
              parseDates: {},
              dedupe: [],
            },
          }
        : {}),
      ...(enabled.formulas
        ? { formulas: toolConfigs.formulas ?? { calculatedColumns: [], joins: [] } }
        : {}),
      ...(enabled.pivot ? { pivot: toolConfigs.pivot ?? { rowKeys: [], colKeys: [], values: [] } } : {}),
      ...(enabled.formatting && toolConfigs.formatting ? { formatting: toolConfigs.formatting } : {}),
      ...(enabled.charts && toolConfigs.charts ? { charts: toolConfigs.charts } : {}),
      ...(enabled.automation && toolConfigs.automation ? { automation: toolConfigs.automation } : {}),
    };
    setToolConfigs(configs);
    navigate('/preview');
  };

  return (
    <WizardLayout
      step="tools"
      title="Choose tools"
      description="All work happens locally. Every tool writes to the change log."
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/issues')}>Back</Button>
          <Button onClick={handleContinue}>Run & Preview</Button>
        </>
      }
    >
      <div className="space-y-3">
        {TOOL_CARDS.map((card) => (
          <div key={card.id} className="flex items-start gap-3 rounded border bg-card p-3">
            <Checkbox
              checked={enabled[card.id] ?? false}
              onCheckedChange={() => toggle(card.id)}
              aria-label={`Enable ${card.label}`}
            />
            <div className="flex-1">
              <p className="text-sm font-medium">{card.label}</p>
              <p className="text-xs text-muted-foreground">{card.description}</p>
              {enabled[card.id] ? (
                <div className="mt-3 border-t pt-3">
                  {card.id === 'cleaning' ? <CleaningTool /> : null}
                  {card.id === 'formulas' ? <FormulasTool /> : null}
                  {card.id === 'pivot' ? <PivotTool /> : null}
                  {card.id === 'formatting' ? <FormattingTool /> : null}
                  {card.id === 'charts' ? <ChartsTool /> : null}
                  {card.id === 'automation' ? <AutomationTool /> : null}
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </WizardLayout>
  );
}
