import type { ColumnProfile, ColumnRole, RoleCandidate } from '@core/types';

/**
 * A role question for the UI: "I think this is X. Am I right?"
 * Only generated when the top candidate is not confidently unique.
 */
export interface RoleQuestion {
  readonly columnId: string;
  readonly header: string;
  readonly proposed: ColumnRole;
  readonly proposedConfidence: number;
  readonly alternates: ReadonlyArray<RoleCandidate>;
  readonly sampleValues: ReadonlyArray<unknown>;
  readonly prompt: string;
}

const HIGH_CONFIDENCE = 0.85;
const ALTERNATE_PROXIMITY = 0.15;

export function generateRoleQuestions(
  profiles: ReadonlyArray<ColumnProfile>,
): ReadonlyArray<RoleQuestion> {
  const out: RoleQuestion[] = [];
  for (const profile of profiles) {
    const top = profile.candidateRoles[0];
    if (!top) continue;

    const alternates = profile.candidateRoles.slice(1).filter(
      (c) => top.confidence - c.confidence <= ALTERNATE_PROXIMITY,
    );

    const isConfidentUnique = top.confidence >= HIGH_CONFIDENCE && alternates.length === 0;

    if (isConfidentUnique) continue;

    out.push({
      columnId: profile.columnId,
      header: profile.header,
      proposed: top.role,
      proposedConfidence: top.confidence,
      alternates,
      sampleValues: profile.sampleValues.slice(0, 5),
      prompt:
        top.confidence < HIGH_CONFIDENCE
          ? `I think this column is "${top.role}". Am I right?`
          : `This column could be "${top.role}" or something else. Please confirm.`,
    });
  }
  return out;
}