import type { ColumnProfile, DataContract, Issue } from '@core/types';

import { makeIssue } from './_helpers';

export function detectDuplicateIssues(
  profiles: ReadonlyArray<ColumnProfile>,
  _contract: Partial<DataContract>,
): ReadonlyArray<Issue> {
  const issues: Issue[] = [];
  for (const p of profiles) {
    if (!p.isPotentialKey) continue;
    if (p.cardinality >= p.nonNullCount) continue;

    const dupCount = p.nonNullCount - p.cardinality;
    if (dupCount < 1) continue;

    issues.push(
      makeIssue({
        type: 'duplicate_key',
        severity: 'block',
        title: `Duplicate values in "${p.header}"`,
        description: `${dupCount} duplicate row(s) detected on a potential key column.`,
        columnId: p.columnId,
        evidence: {
          distinct: p.cardinality,
          total: p.nonNullCount,
          samples: p.sampleValues.slice(0, 5),
        },
        suggestions: [
          { id: 'first', label: 'Keep first occurrence', value: 'first', isDefault: true },
          { id: 'last', label: 'Keep last occurrence', value: 'last' },
          { id: 'aggregate', label: 'Aggregate (sum numeric columns)', value: 'aggregate' },
          { id: 'keep', label: 'Keep all rows', value: 'keep' },
        ],
      }),
    );
  }
  return issues;
}