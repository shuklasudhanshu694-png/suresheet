import { CheckCircle2 } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useSessionStore } from '@store/sessionStore';
import { Badge } from '@ui/components/primitives/Badge';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

export function ContractConfirmedScreen(): JSX.Element {
  const navigate = useNavigate();
  const contract = useSessionStore((s) => s.contract);
  const auditLog = useSessionStore((s) => s.auditLog);

  if (!contract) return <Navigate to="/columns" replace />;

  const roles = Object.entries(contract.roles);

  return (
    <WizardLayout
      step="columns"
      title="Contract confirmed"
      description="Your data contract is confirmed. Review detected issues before choosing tools and preparing an export."
      footer={
        <>
          <Button variant="outline" onClick={() => navigate('/columns')}>
            Back
          </Button>
          <Button onClick={() => navigate('/issues')}>Review issues</Button>
        </>
      }
    >
      <div className="flex items-start gap-3 rounded-md border border-success/40 bg-success/5 p-3 text-sm">
        <CheckCircle2 className="mt-0.5 h-4 w-4 text-success" aria-hidden="true" />
        <p>
          <strong>Week 1 milestone reached.</strong> Your data contract is confirmed. Review each
          detected issue before applying any changes.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Data Contract</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <span className="text-xs text-muted-foreground">Sheet</span>
              <p className="font-mono">{contract.sheetName}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Header row</span>
              <p className="font-mono">{contract.headerRow}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Range</span>
              <p className="font-mono">
                {contract.range.from}:{contract.range.to}
              </p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Fingerprint</span>
              <p className="truncate font-mono text-xs">{contract.fingerprint.slice(0, 16)}…</p>
            </div>
          </div>

          <div>
            <p className="mb-1 text-xs text-muted-foreground">Column roles ({roles.length})</p>
            <div className="flex flex-wrap gap-1.5">
              {roles.map(([columnId, role]) => (
                <Badge key={columnId} variant="secondary" className="font-mono text-2xs">
                  {columnId} → {role}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1 text-xs text-muted-foreground">
              Audit entries logged ({auditLog.length})
            </p>
            <div className="max-h-48 overflow-y-auto rounded border bg-muted/30 p-2 text-2xs font-mono">
              {auditLog.map((entry) => (
                <div key={entry.id} className="truncate">
                  <span className="text-muted-foreground">{entry.step}</span> • {entry.rule} •{' '}
                  {entry.reason}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </WizardLayout>
  );
}
