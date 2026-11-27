import { z } from 'zod';

/**
 * Every transformation is an AuditEntry.
 * Exports always include the Audit Log as a sheet.
 * The log is the trust foundation — the user can see exactly what changed.
 */

export const AUDIT_STEP_VALUES = [
  'parse',
  'structure',
  'profile',
  'role_confirm',
  'issue_resolve',
  'clean',
  'formulas',
  'pivot',
  'format',
  'chart',
  'automation',
  'export',
] as const;
export type AuditStep = (typeof AUDIT_STEP_VALUES)[number];
export const AuditStepSchema = z.enum(AUDIT_STEP_VALUES);

/** Input recorded by a transform before it becomes a full AuditEntry. */
export interface LogInput {
  readonly step: AuditStep;
  readonly rule: string;
  readonly columnId?: string;
  readonly rowIndex?: number;
  readonly before: unknown;
  readonly after: unknown;
  readonly reason: string;
  readonly userChoice?: string;
}

export interface AuditEntry {
  readonly id: string;
  readonly step: AuditStep;
  readonly rule: string;
  readonly columnId?: string;
  readonly rowIndex?: number;
  readonly before: unknown;
  readonly after: unknown;
  readonly reason: string;
  readonly userChoice?: string;
  readonly timestamp: string;
}

export const AuditEntrySchema = z.object({
  id: z.string(),
  step: AuditStepSchema,
  rule: z.string(),
  columnId: z.string().optional(),
  rowIndex: z.number().int().nonnegative().optional(),
  before: z.unknown(),
  after: z.unknown(),
  reason: z.string(),
  userChoice: z.string().optional(),
  timestamp: z.string().datetime(),
});

export interface AuditSummary {
  readonly totalEntries: number;
  readonly byStep: Readonly<Record<AuditStep, number>>;
  readonly startTime: string;
  readonly endTime: string;
}