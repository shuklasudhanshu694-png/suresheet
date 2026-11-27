import { Download, Loader2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useWorker } from '@app/providers/WorkerProvider';
import { useToast } from '@app/providers/ToastProvider';
import { renderChartToDataURL } from '@core/tools/charts/render';
import { AppError } from '@lib/errors';
import { useSessionStore } from '@store/sessionStore';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

type ExportPhase = 'idle' | 'rendering-charts' | 'building' | 'done';

export function ExportScreen(): JSX.Element {
  const navigate = useNavigate();
  const { api } = useWorker();
  const toast = useToast();

  const workbook = useSessionStore((s) => s.workbook);
  const contract = useSessionStore((s) => s.contract);
  const profiles = useSessionStore((s) => s.columnProfiles);
  const toolConfigs = useSessionStore((s) => s.toolConfigs);
  const issues = useSessionStore((s) => s.issues);
  const toolResults = useSessionStore((s) => s.toolResults);

  const [phase, setPhase] = useState<ExportPhase>('idle');

  const handleExport = useCallback(async () => {
    if (!api || !workbook || !contract) return;

    setPhase('rendering-charts');
    try {
      // 1. Render charts on main thread (ECharts needs DOM)
      const chartImages: Array<{
        specId: string;
        title: string;
        pngBuffer: ArrayBuffer;
      }> = [];

      // Charts are available via the session store's tool results if the
      // user enabled the charts tool. The current ToolResultsState does
      // not persist chart specs, so we re-run runTools quickly to grab them.
      const toolRun = await api.runTools({ workbook, contract, toolConfigs, profiles });

      for (const chartSpec of toolRun.chartSpecs) {
        try {
          const dataURL = await renderChartToDataURL(chartSpec, { width: 720, height: 420 });
          const res = await fetch(dataURL);
          const blob = await res.blob();
          const buffer = await blob.arrayBuffer();
          chartImages.push({
            specId: chartSpec.spec.id,
            title: chartSpec.spec.title,
            pngBuffer: buffer,
          });
        } catch (chartErr) {
          // Skip failed charts — do not fail the whole export
          // eslint-disable-next-line no-console
          console.warn('[export] chart render failed', chartErr);
        }
      }

      setPhase('building');

      // 2. Build the workbook in the worker
      const result = await api.buildWorkbook({
        workbook,
        contract,
        toolConfigs,
        profiles,
        issues,
        chartImages,
      });

      // 3. Download
      const blob = new Blob([result.xlsx], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const base = workbook.fileName.replace(/\.(xlsx?|csv)$/i, '');
      a.href = url;
      a.download = `${base}-sheetsure.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setPhase('done');
      toast.success(
        'Workbook downloaded',
        `${result.summary.cleanedRows} rows · ${result.summary.auditCount} audit entries`,
      );
    } catch (err) {
      setPhase('idle');
      const code = err instanceof AppError ? err.code : undefined;
      const message =
        err instanceof Error
          ? err.message
          : 'Export failed. Your original file is unchanged.';
      toast.error('Export failed', code ? `${code}: ${message}` : message);
      // eslint-disable-next-line no-console
      console.error('[export] failed', err);
    }
  }, [api, workbook, contract, toolConfigs, profiles, issues, toast]);

  if (!workbook) return <Navigate to="/upload" replace />;
  if (!contract) return <Navigate to="/columns" replace />;

  const isWorking = phase === 'rendering-charts' || phase === 'building';

  return (
    <WizardLayout
      step="export"
      title="Export"
      description="Download your finished workbook with 6 sheets."
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/preview')} disabled={isWorking}>
            Back
          </Button>
          <Button onClick={() => void handleExport()} disabled={isWorking}>
            {isWorking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {phase === 'rendering-charts' ? 'Rendering charts…' : 'Building workbook…'}
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                Download .xlsx
              </>
            )}
          </Button>
        </>
      }
    >
      <Card className="bg-gradient-to-br from-card to-secondary/30">
        <CardHeader>
          <CardTitle className="text-base">What's in your workbook</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>✅ <strong>Cleaned Data</strong> — all rows after transformations</p>
          <p>✅ <strong>Summary</strong> — pivot-style aggregation</p>
          <p>✅ <strong>Dashboard</strong> — rendered charts</p>
          <p>✅ <strong>Issues</strong> — everything detected and resolved</p>
          <p>✅ <strong>Change Log</strong> — every cell that changed</p>
          <p>✅ <strong>README</strong> — contract, fingerprint, safety notes</p>
        </CardContent>
      </Card>

      {toolResults?.pivot ? (
        <p className="text-xs text-muted-foreground">
          {toolResults.totalRows.toLocaleString()} rows · grand total{' '}
          {String(toolResults.pivot.grandTotal.value)}
        </p>
      ) : null}

      <p className="text-xs text-muted-foreground">
        Your file never leaves this device. The workbook is generated locally and
        downloaded directly.
      </p>
    </WizardLayout>
  );
}
