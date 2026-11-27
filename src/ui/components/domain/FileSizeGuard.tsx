import { AlertTriangle } from 'lucide-react';

import { formatBytes } from '@lib/limits';

export interface FileSizeGuardProps {
  readonly fileSize: number;
  readonly maxBytes: number;
  readonly warnBytes: number;
}

export function FileSizeGuard({ fileSize, maxBytes, warnBytes }: FileSizeGuardProps): JSX.Element | null {
  if (fileSize > maxBytes) {
    return (
      <div role="alert" className="flex items-start gap-3 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" aria-hidden="true" />
        <div>
          <p className="font-medium text-destructive">File too large</p>
          <p className="text-muted-foreground">
            {formatBytes(fileSize)} exceeds the limit of {formatBytes(maxBytes)}.
          </p>
        </div>
      </div>
    );
  }
  if (fileSize > warnBytes) {
    return (
      <div role="status" className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning/5 p-3 text-sm">
        <AlertTriangle className="mt-0.5 h-4 w-4 text-warning" aria-hidden="true" />
        <div>
          <p className="font-medium">Large file</p>
          <p className="text-muted-foreground">
            {formatBytes(fileSize)} — processing may take a little longer.
          </p>
        </div>
      </div>
    );
  }
  return null;
}