import { ShieldAlert } from 'lucide-react';

import type { ColumnProfile, PIIFlag } from '@core/types';

const LABELS: Record<PIIFlag, string> = {
  email: 'Email addresses',
  phone: 'Phone numbers',
  aadhaar: 'Aadhaar numbers',
  pan: 'PAN numbers',
  bank_account: 'Bank accounts',
  pincode: 'Pincodes',
  name: 'Names',
  address: 'Addresses',
  gstin: 'GSTINs',
};

export interface PIIWarningProps {
  readonly profiles: ReadonlyArray<ColumnProfile>;
}

export function PIIWarning({ profiles }: PIIWarningProps): JSX.Element | null {
  const detections = profiles.flatMap((p) =>
    p.piiFlags.map((flag) => ({ column: p.header, flag })),
  );
  if (detections.length === 0) return null;

  const uniqueFlags = Array.from(new Set(detections.map((d) => d.flag)));

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-md border border-warning/40 bg-warning/5 p-3 text-sm"
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 text-warning" aria-hidden="true" />
      <div>
        <p className="font-medium">This file contains personal data</p>
        <p className="text-muted-foreground">
          Detected: {uniqueFlags.map((f) => LABELS[f]).join(', ')}.
          Your file stays in your browser — nothing is uploaded. You may want to
          redact before exporting.
        </p>
      </div>
    </div>
  );
}