import type { ColumnProfile, DataContract, Issue } from '@core/types';

import { makeIssue } from './_helpers';

const UNIT_RE = /\b(kg|g|mg|l|ml|gm|gram|litre|liter|pcs|piece)\b/i;
const MULTI_VALUE_RE = /[,;/|]/;

export function detectMiscIssues(
  profiles: ReadonlyArray<ColumnProfile>,
  _contract: Partial<DataContract>,
): ReadonlyArray<Issue> {
  const issues: Issue[] = [];
  for (const p of profiles) {
    const strings = p.sampleValues.filter((v): v is string => typeof v === 'string');
    if (strings.length === 0) continue;

    if (p.candidateRoles.some((c) => c.role === 'metric.quantity')) {
      const withUnits = strings.filter((s) => UNIT_RE.test(s));
      if (withUnits.length > 0) {
        const units = new Set(withUnits.map((s) => UNIT_RE.exec(s)?.[1]?.toLowerCase() ?? ''));
        if (units.size > 1) {
          issues.push(
            makeIssue({
              type: 'mixed_units',
              severity: 'block',
              title: `Mixed units in "${p.header}"`,
              description: `Units found: ${Array.from(units).join(', ')}. Cannot sum safely.`,
              columnId: p.columnId,
              evidence: { units: Array.from(units), samples: withUnits.slice(0, 5) },
              suggestions: [
                { id: 'refuse', label: 'Refuse to aggregate', value: 'refuse', isDefault: true },
                { id: 'first', label: 'Assume first unit', value: 'first' },
              ],
            }),
          );
        }
      }
    }

    const withDelims = strings.filter((s) => MULTI_VALUE_RE.test(s));
    if (withDelims.length >= Math.ceil(strings.length / 3) && withDelims.length > 0) {
      const isPhoneLike = p.piiFlags.includes('phone') || p.candidateRoles.some((c) => c.role === 'person.phone');
      if (isPhoneLike) {
        issues.push(
          makeIssue({
            type: 'multi_value_cell',
            severity: 'warn',
            title: `Multiple values in "${p.header}"`,
            description: 'Some cells contain multiple values separated by commas or slashes.',
            columnId: p.columnId,
            evidence: { samples: withDelims.slice(0, 5) },
            suggestions: [
              { id: 'first', label: 'Keep first value', value: 'first', isDefault: true },
              { id: 'join', label: 'Join with slash', value: 'join' },
              { id: 'keep', label: 'Leave as-is', value: 'keep' },
            ],
          }),
        );
      }
    }
  }
  return issues;
}