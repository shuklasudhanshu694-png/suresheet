import { ShieldCheck } from 'lucide-react';

import { APP } from '@app/config';

export function Footer(): JSX.Element {
  return (
    <footer className="border-t bg-background px-4 py-6 text-xs text-muted-foreground">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-success" aria-hidden="true" />
          <span>
            Your file never leaves this device. <span className="hidden sm:inline">No upload, no analytics, no AI.</span>
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <a href={APP.privacyUrl} className="hover:text-foreground" target="_blank" rel="noreferrer noopener">
            Privacy
          </a>
          <a href="/security.html" className="hover:text-foreground" target="_blank" rel="noreferrer noopener">
            Security
          </a>
          <a
            href={APP.repositoryUrl}
            className="hover:text-foreground"
            target="_blank"
            rel="noreferrer noopener"
          >
            Source
          </a>
          <span>
            v{APP.version} • {APP.buildTime.slice(0, 10)}
          </span>
        </div>
      </div>
    </footer>
  );
}