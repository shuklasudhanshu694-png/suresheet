import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useWorker } from '@app/providers/WorkerProvider';
import { useToast } from '@app/providers/ToastProvider';
import type { CellValue } from '@core/types';
import { useSessionStore } from '@store/sessionStore';
import { AuditDiff } from '@ui/components/domain/AuditDiff';
import { PreviewTable } from '@ui/components/domain/PreviewTable';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';
import { Progress } from '@ui/components/primitives/Progress';

export function PreviewScreen(): JSX.Element {
  const navigate = useNavigate();
  const { api } = useWorker();
  const toast = useToast();

  const workbook = useSessionStore((s) => s.workbook);
  const contract = useSessionStore((s) => s.contract);
  const profiles = useSessionStore((s) => s.columnProfiles);
  const toolConfigs = useSessionStore((s) => s.toolConfigs);
  const toolResults = useSessionStore((s) => s.toolResults);
  const setToolResults = useSessionStore((s) => s.setToolResults);
  const auditLog = useSessionStore((s) => s.auditLog);

  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!api || !workbook || !contract || toolResults || running) return;
    setRunning(true);
    void api
      .runTools({ workbook, contract, toolConfigs, profiles })
      .then((res) => {
        setToolResults({
          cleanedHeaders: res.cleanedHeaders,
          cleanedRowsSample: res.cleanedRowsSample,
          totalRows: res.totalRows,
          pivot: res.pivot,
          formulasCount: res.formulasSummary.addedColumns.length,
          duplicateRowsRemoved: res.cleaningSummary.duplicateRowsRemoved,
          auditCount: res.auditCount,
        });
      })
      .catch((err: unknown) => {
        toast.error('Could not run tools', err instanceof Error ? err.message : 'Unknown');
      })
      .finally(() => setRunning(false));
  }, [api, workbook, contract, profiles, toolConfigs, toolResults, running, setToolResults, toast]);

  if (!workbook) return <Navigate to="/upload" replace />;
  if (!contract) return <Navigate to="/columns" replace />;

  return (
    <WizardLayout
      step="preview"
      title="Preview"
      description="Review the results before export. Nothing is final until you download."
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/tools')}>Back</Button>
          <Button onClick={() => navigate('/export')} disabled={!toolResults}>
            Continue to Export
          </Button>
        </>
      }
    >
      {running ? <Progress value={80} aria-label="Running tools" /> : null}

      {toolResults ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card className="bg-gradient-to-br from-card to-primary/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">Rows</CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold gradient-text">
                {toolResults.totalRows.toLocaleString()}
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-card to-warning/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">
                  Removed duplicates
                </CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold">
                {toolResults.duplicateRowsRemoved}
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-card to-success/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs uppercase tracking-wide text-muted-foreground">
                  Audit entries
                </CardTitle>
              </CardHeader>
              <CardContent className="text-3xl font-bold">
                {auditLog.length + toolResults.auditCount}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle className="text-base">Cleaned data (sample)</CardTitle></CardHeader>
            <CardContent>
              <PreviewTable
                headers={toolResults.cleanedHeaders}
                rows={toolResults.cleanedRowsSample as ReadonlyArray<ReadonlyArray<CellValue>>}
              />
            </CardContent>
          </Card>

          {toolResults.pivot ? (
            <Card>
              <CardHeader><CardTitle className="text-base">Summary preview</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {toolResults.pivot.rowHeaders.length} groups · {toolResults.pivot.measureOp}(
                  {toolResults.pivot.measureLabel}) · grand total:{' '}
                  {String(toolResults.pivot.grandTotal.value)}
                </p>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader><CardTitle className="text-base">Change log</CardTitle></CardHeader>
            <CardContent>
              <AuditDiff entries={auditLog} />
            </CardContent>
          </Card>
        </>
      ) : null}
    </WizardLayout>
  );
}
