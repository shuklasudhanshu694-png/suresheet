import type { ColumnProfile, DataContract, Issue } from '@core/types';

import { parseDateValue } from '../../transforms/parseDate';

import { makeIssue } from './_helpers';

export function detectDateIssues(
  profiles: ReadonlyArray<ColumnProfile>,
  contract: Partial<DataContract>,
): ReadonlyArray<Issue> {
  const issues: Issue[] = [];
  for (const p of profiles) {
    const isDateRole =
      contract.roles?.[p.columnId] === 'time.date' ||
      p.candidateRoles.some((c) => c.role === 'time.date' && c.confidence >= 0.5);
    const isDateType = p.inferredType === 'date';
    if (!isDateRole && !isDateType) continue;

    const samples = p.sampleValues.filter((v): v is string => typeof v === 'string');
    if (samples.length === 0) continue;

    let ambiguous = 0;
    let invalid = 0;
    for (const s of samples) {
      const r = parseDateValue(s, 'auto');
      if (r.ambiguous) ambiguous++;
      if (r.value === null && s.trim().length > 0) invalid++;
    }

    if (ambiguous >= Math.ceil(samples.length / 2)) {
      issues.push(
        makeIssue({
          type: 'ambiguous_date',
          severity: 'block',
          title: `Ambiguous dates in "${p.header}"`,
          description: 'Dates could be read as DD/MM/YYYY or MM/DD/YYYY.',
          columnId: p.columnId,
          evidence: { ambiguousSamples: samples.slice(0, 5), count: ambiguous },
          suggestions: [
            { id: 'dmy', label: 'DD/MM/YYYY (day first)', value: 'DD/MM/YYYY', isDefault: true },
            { id: 'mdy', label: 'MM/DD/YYYY (month first)', value: 'MM/DD/YYYY' },
          ],
        }),
      );
    }

    if (invalid > 0) {
      issues.push(
        makeIssue({
          type: 'invalid_date',
          severity: 'warn',
          title: `Invalid dates in "${p.header}"`,
          description: `${invalid} value(s) are not valid dates.`,
          columnId: p.columnId,
          evidence: {
            invalidSamples: samples
              .filter((s) => parseDateValue(s, 'auto').value === null)
              .slice(0, 5),
          },
          suggestions: [
            { id: 'skip', label: 'Leave as-is', value: 'skip', isDefault: true },
            { id: 'null', label: 'Replace with blank', value: 'null' },
          ],
        }),
      );
    }
  }
  return issues;
}
