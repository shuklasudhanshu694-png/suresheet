import type { ChartSpec } from '@core/types';
import type { ChartSpecWithData } from '@core/tools/charts/spec';
import { Badge } from '@ui/components/primitives/Badge';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

const CHART_KIND_LABELS: Partial<Record<ChartSpec['kind'], string>> = {
  bar: 'Bar',
  line: 'Line',
  pie: 'Pie',
  donut: 'Donut',
  area: 'Area',
};

export interface ChartPickerProps {
  readonly charts: ReadonlyArray<ChartSpecWithData>;
  readonly enabled: Readonly<Record<string, boolean>>;
  readonly onToggle: (chartId: string) => void;
}

export function ChartPicker({ charts, enabled, onToggle }: ChartPickerProps): JSX.Element {
  if (charts.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-sm text-muted-foreground">
          No charts recommended for this file. Add a date or category column to enable charts.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {charts.map((chart) => {
        const on = enabled[chart.spec.id] ?? true;
        return (
          <Card key={chart.spec.id} className={on ? 'border-primary/50' : 'opacity-60'}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">{chart.spec.title}</CardTitle>
                <Badge variant="secondary">{CHART_KIND_LABELS[chart.spec.kind] ?? chart.spec.kind}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              <p className="text-muted-foreground">
                {chart.categories.length} categories • {chart.series[0]?.data.length ?? 0} data points
              </p>
              {chart.warnings.length > 0 ? (
                <div className="rounded bg-warning/10 p-2 text-warning">
                  {chart.warnings.map((w, i) => (
                    <p key={i}>{w}</p>
                  ))}
                </div>
              ) : null}
              <Button
                size="sm"
                variant={on ? 'default' : 'outline'}
                onClick={() => onToggle(chart.spec.id)}
              >
                {on ? 'Included' : 'Excluded'}
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}