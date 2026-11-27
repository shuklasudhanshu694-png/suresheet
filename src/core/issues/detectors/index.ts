import type { ColumnProfile, DataContract, Issue, RawSheet, RawWorkbook } from '@core/types';

import { detectDateIssues } from './dates';
import { detectDuplicateIssues } from './duplicates';
import { detectMiscIssues } from './misc';
import { detectNumberIssues } from './numbers';
import { detectSecurityIssues } from './security';
import { detectStructureIssues } from './structure';
import { detectSynonymIssues } from './synonyms';

export interface DetectInput {
  readonly workbook: RawWorkbook;
  readonly sheet: RawSheet;
  readonly profiles: ReadonlyArray<ColumnProfile>;
  readonly contract: Partial<DataContract>;
}

export function detectAllIssues(input: DetectInput): ReadonlyArray<Issue> {
  const { workbook, sheet, profiles, contract } = input;

  const structural = detectStructureIssues({
    profiles,
    hiddenRows: sheet.hiddenRows.length,
    hiddenCols: sheet.hiddenCols.length,
    mergedRanges: sheet.merges.length,
    subtotalRows: detectSubtotalRows(sheet),
    hasFormulaCells: workbook.sheets.some((s) => s.cells.some((c) => c.formula !== undefined)),
  });

  const all: Issue[] = [
    ...structural,
    ...detectDateIssues(profiles, contract),
    ...detectNumberIssues(profiles, contract),
    ...detectSynonymIssues(profiles, contract),
    ...detectDuplicateIssues(profiles, contract),
    ...detectSecurityIssues(profiles, contract),
    ...detectMiscIssues(profiles, contract),
  ];

  const seen = new Set<string>();
  const out: Issue[] = [];
  for (const issue of all) {
    const key = `${issue.type}::${issue.columnId ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(issue);
  }
  return out;
}

function detectSubtotalRows(sheet: RawSheet): number {
  const words = /^(?:sub\s*)?(?:grand\s*)?total$/i;
  let count = 0;
  const seen = new Set<number>();
  for (const cell of sheet.cells) {
    if (typeof cell.value === 'string' && words.test(cell.value.trim()) && !seen.has(cell.row)) {
      seen.add(cell.row);
      count++;
    }
  }
  return count;
}

export { detectDateIssues, detectNumberIssues, detectSynonymIssues, detectDuplicateIssues };
export { detectSecurityIssues, detectMiscIssues, detectStructureIssues };
export { detectSchemaDrift } from './schemaDrift';
