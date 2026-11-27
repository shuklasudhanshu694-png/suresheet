import type { ColumnProfile, Issue } from '@core/types';

import { makeIssue } from './_helpers';

export interface StructureInput {
  readonly profiles: ReadonlyArray<ColumnProfile>;
  readonly hiddenRows: number;
  readonly hiddenCols: number;
  readonly mergedRanges: number;
  readonly subtotalRows: number;
  readonly hasFormulaCells: boolean;
}

export function detectStructureIssues(input: StructureInput): ReadonlyArray<Issue> {
  const issues: Issue[] = [];

  if (input.mergedRanges > 0) {
    issues.push(
      makeIssue({
        type: 'merged_cells',
        severity: 'warn',
        title: `${input.mergedRanges} merged range(s) detected`,
        description: 'Merged cells break formulas and pivots. Choose how to fill them.',
        evidence: { ranges: input.mergedRanges },
        suggestions: [
          { id: 'fill', label: 'Unmerge and repeat value', value: 'fill', isDefault: true },
          { id: 'blank', label: 'Unmerge and leave blank', value: 'blank' },
        ],
      }),
    );
  }

  if (input.hiddenRows > 0 || input.hiddenCols > 0) {
    issues.push(
      makeIssue({
        type: 'hidden_rows',
        severity: 'warn',
        title: 'Hidden data detected',
        description: `${input.hiddenRows} hidden row(s), ${input.hiddenCols} hidden column(s).`,
        evidence: { hiddenRows: input.hiddenRows, hiddenCols: input.hiddenCols },
        suggestions: [
          { id: 'include', label: 'Include hidden data', value: 'include', isDefault: true },
          { id: 'exclude', label: 'Exclude hidden data', value: 'exclude' },
        ],
      }),
    );
  }

  if (input.subtotalRows > 0) {
    issues.push(
      makeIssue({
        type: 'subtotal_rows',
        severity: 'warn',
        title: `${input.subtotalRows} subtotal row(s) detected`,
        description: 'Subtotal rows will be double-counted if included in totals.',
        evidence: { count: input.subtotalRows },
        suggestions: [
          { id: 'exclude', label: 'Exclude subtotal rows', value: 'exclude', isDefault: true },
          { id: 'include', label: 'Include subtotal rows', value: 'include' },
        ],
      }),
    );
  }

  if (input.hasFormulaCells) {
    issues.push(
      makeIssue({
        type: 'formula_vs_value',
        severity: 'warn',
        title: 'Formula cells detected',
        description: 'Some cells contain formulas. SheetSure reads the computed value.',
        evidence: {},
        suggestions: [
          { id: 'values', label: 'Use computed values', value: 'values', isDefault: true },
          { id: 'skip', label: 'Skip formula cells', value: 'skip' },
        ],
      }),
    );
  }

  return issues;
}