import { CheckCircle2 } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { logAudit } from '@core/audit/auditLog';
import type { ColumnRole, DataContract, Semantics } from '@core/types';
import { DataContractSchema } from '@core/types';
import { fingerprintOf } from '@lib/hash';
import { useSessionStore } from '@store/sessionStore';
import { ColumnMapper } from '@ui/components/domain/ColumnMapper';
import { PIIWarning } from '@ui/components/domain/PIIWarning';
import { Button } from '@ui/components/primitives/Button';

import { SemanticsForm } from './SemanticsForm';

export function ColumnConfirmation(): JSX.Element {
  const navigate = useNavigate();

  const profiles = useSessionStore((s) => s.columnProfiles);
  const workbook = useSessionStore((s) => s.workbook);
  const activeSheetName = useSessionStore((s) => s.activeSheetName);
  const headerRow = useSessionStore((s) => s.headerRow);
  const setContract = useSessionStore((s) => s.setContract);
  const appendAuditBatch = useSessionStore((s) => s.appendAuditBatch);

  const initialAssignments = useMemo<Record<string, ColumnRole>>(() => {
    const out: Record<string, ColumnRole> = {};
    for (const p of profiles) {
      out[p.columnId] = p.candidateRoles[0]?.role ?? 'unknown';
    }
    return out;
  }, [profiles]);

  const [assignments, setAssignments] = useState<Record<string, ColumnRole>>(initialAssignments);
  const [semantics, setSemantics] = useState<Semantics>({});
  const [submitting, setSubmitting] = useState(false);

  const sheet = workbook?.sheets.find((s) => s.name === activeSheetName) ?? null;

  const handleConfirm = useCallback(async () => {
    if (!workbook || !sheet || headerRow === null) return;
    setSubmitting(true);
    try {
      const roles: Record<string, ColumnRole> = {};
      for (const [columnId, role] of Object.entries(assignments)) {
        roles[columnId] = role;
      }

      const fingerprint = await fingerprintOf({
        sheetName: sheet.name,
        columns: profiles.map((p) => ({
          columnId: p.columnId,
          header: p.header,
          inferredType: p.inferredType,
        })),
      });

      const range = {
        from: `A${headerRow + 1}`,
        to: `${
          columnLetter(Math.max(1, sheet.columnCount))
        }${sheet.rowCount}`,
      };

      const candidate: DataContract = {
        version: 1,
        sheetName: sheet.name,
        headerRow,
        range,
        roles,
        semantics,
        aliasMaps: {},
        exclusions: {},
        thresholds: {},
        fingerprint,
      };

      const parsed = DataContractSchema.safeParse(candidate);
      if (!parsed.success) {
        // eslint-disable-next-line no-console
        console.error('[contract] validation failed', parsed.error.flatten());
        return;
      }

      setContract(parsed.data);

      const entries = profiles.map((p) =>
        logAudit({
          step: 'role_confirm',
          rule: 'role.confirm',
          columnId: p.columnId,
          before: p.candidateRoles[0]?.role ?? null,
          after: assignments[p.columnId] ?? 'unknown',
          reason: `Column "${p.header}" assigned role "${assignments[p.columnId]}"`,
          userChoice: assignments[p.columnId],
        }),
      );
      entries.push(
        logAudit({
          step: 'structure',
          rule: 'contract.build',
          before: null,
          after: { sheetName: sheet.name, headerRow, columns: profiles.length },
          reason: 'Data contract built and confirmed',
        }),
      );
      appendAuditBatch(entries);

      navigate('/confirmed');
    } finally {
      setSubmitting(false);
    }
  }, [
    activeSheetName,
    appendAuditBatch,
    assignments,
    headerRow,
    navigate,
    profiles,
    semantics,
    setContract,
    sheet,
    workbook,
  ]);

  if (!workbook) return <Navigate to="/upload" replace />;
  if (!sheet || headerRow === null) return <Navigate to="/structure" replace />;
  if (profiles.length === 0) return <Navigate to="/structure" replace />;

  return (
    <WizardLayout
      step="columns"
      title="Confirm columns"
      description="SheetSure proposes a meaning for each column. Confirm or correct — no guessing."
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/structure')} disabled={submitting}>
            Back
          </Button>
          <Button onClick={() => void handleConfirm()} disabled={submitting}>
            {submitting ? 'Confirming…' : 'Confirm contract'}
          </Button>
        </>
      }
    >
      <div className="flex items-start gap-3 rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
        <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" aria-hidden="true" />
        <p>
          <strong>I think these are your columns.</strong> Adjust any that are wrong,
          then confirm. Nothing is applied to your data until you confirm.
        </p>
      </div>

      <PIIWarning profiles={profiles} />

      <ColumnMapper
        profiles={profiles}
        assignments={assignments}
        onChange={(columnId, role) =>
          setAssignments((prev) => ({ ...prev, [columnId]: role }))
        }
      />

      <SemanticsForm value={semantics} onChange={setSemantics} />
    </WizardLayout>
  );
}

function columnLetter(n: number): string {
  let s = '';
  let num = n;
  while (num > 0) {
    const rem = (num - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    num = Math.floor((num - 1) / 26);
  }
  return s || 'A';
}