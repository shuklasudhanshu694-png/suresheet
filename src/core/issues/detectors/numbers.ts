import type { ColumnProfile, DataContract, Issue } from '@core/types';

import { parseNumberValue } from '../../transforms/parseNumber';

import { makeIssue } from './_helpers';

const CURRENCY_RE = /[₹$€£¥]/;

export function detectNumberIssues(
  profiles: ReadonlyArray<ColumnProfile>,
  _contract: Partial<DataContract>,
): ReadonlyArray<Issue> {
  const issues: Issue[] = [];
  for (const p of profiles) {
    const strings = p.sampleValues.filter((v): v is string => typeof v === 'string');
    if (strings.length === 0) continue;

    const textNumbers = strings.filter((s) => {
      const r = parseNumberValue(s, false);
      return r.changed;
    });
    if (textNumbers.length >= Math.ceil(strings.length / 2)) {
      issues.push(
        makeIssue({
          type: 'text_number',
          severity: 'warn',
          title: `Numbers stored as text in "${p.header}"`,
          description: 'These look like numbers but are stored as text. Sums will fail.',
          columnId: p.columnId,
          evidence: { samples: textNumbers.slice(0, 5), count: textNumbers.length },
          suggestions: [
            { id: 'convert', label: 'Convert to numbers', value: 'convert', isDefault: true },
            { id: 'keep', label: 'Keep as text', value: 'keep' },
          ],
        }),
      );
    }

    const withCurrency = strings.filter((s) => CURRENCY_RE.test(s));
    if (withCurrency.length >= Math.ceil(strings.length / 2)) {
      issues.push(
        makeIssue({
          type: 'currency_symbol',
          severity: 'warn',
          title: `Currency symbols in "${p.header}"`,
          description: 'Values contain currency symbols or thousands separators.',
          columnId: p.columnId,
          evidence: { samples: withCurrency.slice(0, 5) },
          suggestions: [
            { id: 'strip', label: 'Strip symbols, treat as number', value: 'strip', isDefault: true },
            { id: 'keep', label: 'Keep as-is', value: 'keep' },
          ],
        }),
      );
    }
  }
  return issues;
}