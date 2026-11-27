import type { ColumnProfile, DataContract, Issue } from '@core/types';

import { makeIssue } from './_helpers';

const STATUS_ALIASES: ReadonlyArray<ReadonlyArray<string>> = [
  ['paid', 'received', 'done', 'clear', 'cleared', 'settled'],
  ['pending', 'not paid', 'due', 'unpaid', 'awaiting'],
  ['cancelled', 'canceled', 'void', 'cancelled', 'aborted'],
  ['refund', 'refunded', 'returned'],
];

export function detectSynonymIssues(
  profiles: ReadonlyArray<ColumnProfile>,
  _contract: Partial<DataContract>,
): ReadonlyArray<Issue> {
  const issues: Issue[] = [];
  for (const p of profiles) {
    const isStatus = p.candidateRoles.some(
      (c) => c.role.startsWith('status.') && c.confidence >= 0.4,
    );
    if (!isStatus) continue;

    const strings = p.sampleValues.filter((v): v is string => typeof v === 'string');
    if (strings.length === 0) continue;

    const lower = strings.map((s) => s.trim().toLowerCase());
    const distinct = Array.from(new Set(lower));
    if (distinct.length < 2) continue;

    const groupsWithMultiple: Array<ReadonlyArray<string>> = [];
    for (const group of STATUS_ALIASES) {
      const matched = distinct.filter((d) => group.includes(d));
      if (matched.length >= 2) groupsWithMultiple.push(matched);
    }

    if (groupsWithMultiple.length > 0) {
      issues.push(
        makeIssue({
          type: 'status_synonyms',
          severity: 'warn',
          title: `Status synonyms in "${p.header}"`,
          description: 'Statuses use different words for the same state.',
          columnId: p.columnId,
          evidence: { distinctValues: distinct.slice(0, 10), groups: groupsWithMultiple },
          suggestions: [
            { id: 'unify', label: 'Unify synonyms to canonical labels', value: 'unify', isDefault: true },
            { id: 'keep', label: 'Keep as-is', value: 'keep' },
          ],
        }),
      );
    }
  }
  return issues;
}