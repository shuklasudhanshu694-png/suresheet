import type { Issue, IssueType, Resolution, Severity } from '@core/types';

export interface MakeIssueInput {
  readonly type: IssueType;
  readonly severity: Severity;
  readonly title: string;
  readonly description: string;
  readonly columnId?: string;
  readonly rowIndexes?: ReadonlyArray<number>;
  readonly evidence: Readonly<Record<string, unknown>>;
  readonly suggestions: ReadonlyArray<Resolution>;
}

let counter = 0;

export function makeIssue(input: MakeIssueInput): Issue {
  counter += 1;
  const id = `issue-${counter}-${input.type}`;
  return {
    id,
    type: input.type,
    severity: input.severity,
    title: input.title,
    description: input.description,
    columnId: input.columnId,
    rowIndexes: input.rowIndexes,
    evidence: input.evidence,
    suggestions: input.suggestions,
  };
}