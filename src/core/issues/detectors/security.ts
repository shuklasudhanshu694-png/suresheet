import type { ColumnProfile, DataContract, Issue } from '@core/types';

import { makeIssue } from './_helpers';

const PINCODE_RE = /^0\d{5}$/;
const GST_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z]\d[ZX][A-Z\d]$/i;
const PAN_RE = /^[A-Z]{5}\d{4}[A-Z]$/i;

export function detectSecurityIssues(
  profiles: ReadonlyArray<ColumnProfile>,
  _contract: Partial<DataContract>,
): ReadonlyArray<Issue> {
  const issues: Issue[] = [];
  const piiColumns = profiles.filter((p) => p.piiFlags.length > 0);
  if (piiColumns.length > 0) {
    issues.push(
      makeIssue({
        type: 'pii_present',
        severity: 'warn',
        title: 'Personal data detected',
        description: `Columns with PII: ${piiColumns.map((p) => p.header).join(', ')}.`,
        evidence: {
          columns: piiColumns.map((p) => ({ header: p.header, flags: p.piiFlags })),
        },
        suggestions: [
          { id: 'proceed', label: 'Proceed (all local)', value: 'proceed', isDefault: true },
          { id: 'redact', label: 'Redact on export', value: 'redact' },
        ],
      }),
    );
  }

  for (const p of profiles) {
    const strings = p.sampleValues.filter((v): v is string => typeof v === 'string');
    if (strings.length === 0) continue;

    const leading = strings.filter((s) => PINCODE_RE.test(s));
    if (leading.length >= Math.ceil(strings.length / 2)) {
      issues.push(
        makeIssue({
          type: 'leading_zeros',
          severity: 'warn',
          title: `Leading zeros in "${p.header}"`,
          description: 'These values will lose leading zeros if converted to numbers.',
          columnId: p.columnId,
          evidence: { samples: leading.slice(0, 5) },
          suggestions: [
            { id: 'preserve', label: 'Preserve as text', value: 'preserve', isDefault: true },
            { id: 'convert', label: 'Convert to numbers', value: 'convert' },
          ],
        }),
      );
    }

    const invalidGst = strings.filter(
      (s) => s.length === 15 && !GST_RE.test(s) && /[A-Z0-9]/.test(s),
    );
    const invalidPan = strings.filter(
      (s) => s.length === 10 && !PAN_RE.test(s) && /[A-Z0-9]/.test(s),
    );
    if (invalidGst.length > 0 || invalidPan.length > 0) {
      issues.push(
        makeIssue({
          type: 'invalid_gst_pan',
          severity: 'warn',
          title: `Invalid GST/PAN in "${p.header}"`,
          description: 'Some values look like GST/PAN but have invalid formats.',
          columnId: p.columnId,
          evidence: { invalidGst: invalidGst.slice(0, 3), invalidPan: invalidPan.slice(0, 3) },
          suggestions: [
            { id: 'flag', label: 'Flag but keep', value: 'flag', isDefault: true },
            { id: 'clear', label: 'Clear invalid values', value: 'clear' },
          ],
        }),
      );
    }
  }
  return issues;
}