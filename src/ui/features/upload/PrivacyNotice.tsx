import { ShieldCheck } from 'lucide-react';

export function PrivacyNotice(): JSX.Element {
  return (
    <div className="rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
      <p className="flex items-center gap-2">
        <ShieldCheck className="h-3.5 w-3.5 text-success" aria-hidden="true" />
        <span>
          Your file is processed locally in your browser. Nothing is uploaded.
        </span>
      </p>
    </div>
  );
}