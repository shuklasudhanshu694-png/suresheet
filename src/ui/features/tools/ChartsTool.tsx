import { useEffect, useState } from 'react';

import type { ChartSpecWithData } from '@core/tools/charts/spec';
import { useWorker } from '@app/providers/WorkerProvider';
import { useToast } from '@app/providers/ToastProvider';
import { useSessionStore } from '@store/sessionStore';
import { ChartPicker } from '@ui/components/domain/ChartPicker';
import { Progress } from '@ui/components/primitives/Progress';

export function ChartsTool(): JSX.Element {
  const { api } = useWorker();
  const toast = useToast();
  const workbook = useSessionStore((s) => s.workbook);
  const contract = useSessionStore((s) => s.contract);
  const profiles = useSessionStore((s) => s.columnProfiles);
  const toolConfigs = useSessionStore((s) => s.toolConfigs);
  const setToolConfigs = useSessionStore((s) => s.setToolConfigs);

  const [charts, setCharts] = useState<ReadonlyArray<ChartSpecWithData>>([]);
  const [enabled, setEnabled] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!api || !workbook || !contract || loading || charts.length > 0) return;
    setLoading(true);
    void api
      .runTools({ workbook, contract, toolConfigs, profiles })
      .then((res) => {
        setCharts(res.chartSpecs);
        const initial: Record<string, boolean> = {};
        for (const c of res.chartSpecs) initial[c.spec.id] = true;
        setEnabled(initial);
        setToolConfigs({
          ...toolConfigs,
          charts: { charts: res.chartSpecs.map((c) => c.spec) },
        });
      })
      .catch((err: unknown) => {
        toast.error('Charts failed', err instanceof Error ? err.message : 'Unknown error');
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, workbook, contract]);

  const toggle = (id: string): void => setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Charts are recommended from your confirmed roles. Toggle to include/exclude in the dashboard.
      </p>
      {loading ? <Progress value={50} aria-label="Generating chart specs" /> : null}
      <ChartPicker charts={charts} enabled={enabled} onToggle={toggle} />
    </div>
  );
}