import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useWorker } from '@app/providers/WorkerProvider';
import { useToast } from '@app/providers/ToastProvider';
import type { Resolution } from '@core/types';
import { useSessionStore } from '@store/sessionStore';
import { IssueReview } from '@ui/components/domain/IssueReview';
import { Button } from '@ui/components/primitives/Button';
import { Progress } from '@ui/components/primitives/Progress';

export function IssueReviewScreen(): JSX.Element {
  const navigate = useNavigate();
  const { api } = useWorker();
  const toast = useToast();

  const workbook = useSessionStore((s) => s.workbook);
  const contract = useSessionStore((s) => s.contract);
  const profiles = useSessionStore((s) => s.columnProfiles);
  const issues = useSessionStore((s) => s.issues);
  const setIssues = useSessionStore((s) => s.setIssues);
  const setContract = useSessionStore((s) => s.setContract);
  const [resolutions, setResolutions] = useState<Record<string, Resolution>>({});
  const [detecting, setDetecting] = useState(false);
  const [detected, setDetected] = useState(false);

  useEffect(() => {
    if (!api || !workbook || !contract || detected) return;
    setDetecting(true);
    void api
      .detectIssues({ workbook, contract, profiles })
      .then((res) => {
        setIssues(res.issues);
        setDetected(true);
      })
      .catch((err: unknown) => {
        toast.error('Detection failed', err instanceof Error ? err.message : 'Unknown error');
      })
      .finally(() => setDetecting(false));
  }, [api, workbook, contract, profiles, detected, setIssues, toast]);

  const handleResolve = useCallback(
    (issueId: string, resolution: Resolution) => {
      setResolutions((prev) => ({ ...prev, [issueId]: resolution }));
    },
    [],
  );

  const handleContinue = useCallback(async () => {
    if (!api || !contract || !workbook) return;
    const unresolved = issues.filter((i) => i.severity === 'block' && !resolutions[i.id]);
    if (unresolved.length > 0) {
      toast.error('Resolve blocking issues', `${unresolved.length} issue(s) must be resolved first.`);
      return;
    }

    const resolutionArray = Object.entries(resolutions).map(([issueId, r]) => ({
      issueId,
      resolution: r,
    }));

    try {
      const result = await api.resolveIssues({
        contract,
        resolutions: resolutionArray,
        issues,
      });
      setContract(result.contract);
      setIssues(result.issues);
      navigate('/tools');
    } catch (err) {
      toast.error('Could not apply resolutions', err instanceof Error ? err.message : 'Unknown');
    }
  }, [api, contract, issues, navigate, resolutions, setContract, setIssues, toast, workbook]);

  if (!workbook) return <Navigate to="/upload" replace />;
  if (!contract) return <Navigate to="/columns" replace />;

  const resolutionIds: Record<string, string> = {};
  for (const [k, v] of Object.entries(resolutions)) resolutionIds[k] = v.id;

  return (
    <WizardLayout
      step="issues"
      title="Review issues"
      description="These were detected. Choose how to handle each. Nothing changes until you confirm."
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/columns')}>
            Back
          </Button>
          <Button onClick={() => void handleContinue()} disabled={detecting}>
            {detecting ? 'Detecting…' : 'Continue to Tools'}
          </Button>
        </>
      }
    >
      {detecting ? <Progress value={60} aria-label="Detecting issues" /> : null}
      <IssueReview
        issues={issues}
        resolutions={resolutionIds}
        onResolve={handleResolve}
      />
    </WizardLayout>
  );
}