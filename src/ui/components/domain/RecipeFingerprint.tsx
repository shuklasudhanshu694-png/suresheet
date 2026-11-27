import { AlertTriangle, CheckCircle2 } from 'lucide-react';

import { Badge } from '@ui/components/primitives/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

export interface RecipeFingerprintProps {
  readonly status: 'match' | 'drift' | 'unknown';
  readonly missingColumns: ReadonlyArray<string>;
  readonly extraColumns: ReadonlyArray<string>;
  readonly typeChanges: ReadonlyArray<{ header: string; from: string; to: string }>;
}

export function RecipeFingerprint(props: RecipeFingerprintProps): JSX.Element {
  const { status, missingColumns, extraColumns, typeChanges } = props;

  if (status === 'match') {
    return (
      <div className="flex items-start gap-3 rounded-md border border-success/40 bg-success/5 p-3 text-sm">
        <CheckCircle2 className="mt-0.5 h-4 w-4 text-success" aria-hidden="true" />
        <div>
          <p className="font-medium">File matches the recipe</p>
          <p className="text-muted-foreground">Same columns and types as when this recipe was saved.</p>
        </div>
      </div>
    );
  }

  if (status === 'drift') {
    return (
      <div className="flex items-start gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" aria-hidden="true" />
        <div className="space-y-2">
          <p className="font-medium text-destructive">This file does not match the recipe</p>
          {missingColumns.length > 0 ? (
            <div>
              <p className="text-xs text-muted-foreground">Missing columns:</p>
              <div className="flex flex-wrap gap-1">
                {missingColumns.map((c) => (
                  <Badge key={c} variant="destructive">{c}</Badge>
                ))}
              </div>
            </div>
          ) : null}
          {extraColumns.length > 0 ? (
            <div>
              <p className="text-xs text-muted-foreground">Unexpected columns:</p>
              <div className="flex flex-wrap gap-1">
                {extraColumns.map((c) => (
                  <Badge key={c} variant="warning">{c}</Badge>
                ))}
              </div>
            </div>
          ) : null}
          {typeChanges.length > 0 ? (
            <div>
              <p className="text-xs text-muted-foreground">Type changes:</p>
              <ul className="text-xs">
                {typeChanges.map((t) => (
                  <li key={t.header}>
                    <span className="font-mono">{t.header}</span>: {t.from} → {t.to}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-sm">Unknown file</CardTitle></CardHeader>
      <CardContent className="text-sm text-muted-foreground">
        The file could not be inspected for drift.
      </CardContent>
    </Card>
  );
}