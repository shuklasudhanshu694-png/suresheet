import { useCallback, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useWorker } from '@app/providers/WorkerProvider';
import { useToast } from '@app/providers/ToastProvider';
import { logAudit } from '@core/audit/auditLog';
import { useSessionStore } from '@store/sessionStore';
import { Button } from '@ui/components/primitives/Button';
import { Progress } from '@ui/components/primitives/Progress';

import { SheetPicker } from './SheetPicker';
import { TablePicker } from './TablePicker';

export function StructureScreen(): JSX.Element {
  const navigate = useNavigate();
  const { api } = useWorker();
  const toast = useToast();

  const workbook = useSessionStore((s) => s.workbook);
  const activeSheetName = useSessionStore((s) => s.activeSheetName);
  const storedHeaderRow = useSessionStore((s) => s.headerRow);
  const setActiveSheet = useSessionStore((s) => s.setActiveSheet);
  const setHeaderRow = useSessionStore((s) => s.setHeaderRow);
  const setColumnProfiles = useSessionStore((s) => s.setColumnProfiles);
  const appendAudit = useSessionStore((s) => s.appendAudit);

  const sheet = workbook?.sheets.find((s) => s.name === activeSheetName) ?? null;
  const suggested = sheet?.headerCandidates[0] ?? 1;
  const [headerRow, setLocalHeaderRow] = useState<number>(storedHeaderRow ?? suggested);
  const [loading, setLoading] = useState(false);

  const handleContinue = useCallback(async () => {
    if (!workbook || !sheet || !api) return;
    setLoading(true);
    try {
      setHeaderRow(headerRow);
      appendAudit(
        logAudit({
          step: 'structure',
          rule: 'structure.header',
          before: null,
          after: { sheet: sheet.name, headerRow },
          reason: `Header row ${headerRow} in sheet ${sheet.name}`,
        }),
      );

      const { profiles } = await api.profileAndMatch({
        workbook,
        sheetName: sheet.name,
        headerRow,
      });
      setColumnProfiles(profiles);
      toast.success('Columns profiled', `${profiles.length} columns ready to confirm`);
      navigate('/columns');
    } catch (err) {
      toast.error('Could not profile columns', err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [
    api,
    appendAudit,
    headerRow,
    navigate,
    setColumnProfiles,
    setHeaderRow,
    sheet,
    toast,
    workbook,
  ]);

  if (!workbook) {
    return <Navigate to="/upload" replace />;
  }

  if (!sheet) {
    return <Navigate to="/structure" replace />;
  }

  return (
    <WizardLayout
      step="structure"
      title="Confirm the structure"
      description="Which sheet and which row contains the column headers?"
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/upload')} disabled={loading}>
            Back
          </Button>
          <Button onClick={() => void handleContinue()} disabled={loading}>
            {loading ? 'Reading columns…' : 'Continue'}
          </Button>
        </>
      }
    >
      <SheetPicker
        workbook={workbook}
        value={activeSheetName}
        onChange={(name) => {
          setActiveSheet(name);
          const next = workbook.sheets.find((s) => s.name === name);
          setLocalHeaderRow(next?.headerCandidates[0] ?? 1);
        }}
      />

      <div className="text-xs text-muted-foreground">
        Sheet: {sheet.name} • {sheet.rowCount} rows × {sheet.columnCount} columns
        {sheet.hidden ? ' • hidden' : ''}
      </div>

      <TablePicker sheet={sheet} headerRow={headerRow} onChange={setLocalHeaderRow} />

      {loading ? <Progress value={70} aria-label="Profiling" /> : null}
    </WizardLayout>
  );
}