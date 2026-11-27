import type { Issue, Resolution } from '@core/types';
import { Badge } from '@ui/components/primitives/Badge';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

export interface IssueReviewProps {
  readonly issues: ReadonlyArray<Issue>;
  readonly resolutions: Readonly<Record<string, string>>;
  readonly onResolve: (issueId: string, resolution: Resolution) => void;
}

const severityVariant = (sev: Issue['severity']): 'destructive' | 'warning' | 'secondary' => {
  if (sev === 'block') return 'destructive';
  if (sev === 'warn') return 'warning';
  return 'secondary';
};

export function IssueReview({ issues, resolutions, onResolve }: IssueReviewProps): JSX.Element {
  if (issues.length === 0) {
    return (
      <Card>
        <CardContent className="pt-6 text-sm text-muted-foreground">
          No issues detected. You can continue safely.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {issues.map((issue) => {
        const chosen = resolutions[issue.id];
        return (
          <Card key={issue.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
              <div>
                <CardTitle className="flex items-center gap-2 text-base">
                  {issue.title}
                  <Badge variant={severityVariant(issue.severity)}>{issue.severity}</Badge>
                  {chosen ? <Badge variant="success">resolved</Badge> : null}
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{issue.description}</p>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.keys(issue.evidence).length > 0 ? (
                <details className="rounded bg-muted/50 p-2 text-xs">
                  <summary className="cursor-pointer font-medium">Evidence</summary>
                  <pre className="mt-1 overflow-x-auto">
                    {JSON.stringify(issue.evidence, null, 2)}
                  </pre>
                </details>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {issue.suggestions.map((r) => (
                  <Button
                    key={r.id}
                    variant={chosen === r.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => onResolve(issue.id, r)}
                  >
                    {r.label}
                    {r.isDefault && chosen !== r.id ? (
                      <span className="ml-1 text-2xs opacity-70">(suggested)</span>
                    ) : null}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}