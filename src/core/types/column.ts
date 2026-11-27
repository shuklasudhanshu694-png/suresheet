import { z } from 'zod';

/**
 * Column role — the domain-neutral meaning of a column.
 * Every downstream tool (formulas, pivot, formatting, charts) operates on roles, never on raw headers.
 */
export const COLUMN_ROLE_VALUES = [
  // identity
  'id',
  'person.name',
  'person.email',
  'person.phone',
  'person.dob',
  'person.age',
  'person.gender',
  'person.address',
  'person.pincode',
  'org.branch',
  'org.department',
  'org.designation',
  'org.school',
  'org.class',
  'org.subject',
  // product
  'product.name',
  'product.code',
  'product.category',
  'product.unit',
  // time
  'time.date',
  'time.month',
  'time.year',
  'time.period',
  // metrics
  'metric.amount',
  'metric.quantity',
  'metric.rate',
  'metric.price',
  'metric.cost',
  'metric.profit',
  'metric.discount',
  'metric.tax',
  'metric.percentage',
  'metric.salary',
  'metric.marks',
  'metric.attendance',
  'metric.stock',
  // status
  'status.order',
  'status.payment',
  'status.delivery',
  'status.attendance',
  'status.result',
  // meta
  'meta.notes',
  'meta.remarks',
  'unknown',
] as const;

export type ColumnRole = (typeof COLUMN_ROLE_VALUES)[number];

export const ColumnRoleSchema = z.enum(COLUMN_ROLE_VALUES);

export const INFERRED_TYPE_VALUES = [
  'number',
  'string',
  'date',
  'boolean',
  'mixed',
  'empty',
] as const;

export type InferredType = (typeof INFERRED_TYPE_VALUES)[number];

export const InferredTypeSchema = z.enum(INFERRED_TYPE_VALUES);

export const PII_FLAG_VALUES = [
  'email',
  'phone',
  'aadhaar',
  'pan',
  'bank_account',
  'pincode',
  'name',
  'address',
  'gstin',
] as const;

export type PIIFlag = (typeof PII_FLAG_VALUES)[number];

export const PIIFlagSchema = z.enum(PII_FLAG_VALUES);

export interface RoleCandidate {
  readonly role: ColumnRole;
  readonly confidence: number;
  readonly reasons: ReadonlyArray<string>;
}

export interface ColumnProfile {
  readonly columnId: string;
  readonly header: string;
  readonly rawIndex: number;
  readonly inferredType: InferredType;
  readonly cardinality: number;
  readonly nullCount: number;
  readonly nonNullCount: number;
  readonly sampleValues: ReadonlyArray<unknown>;
  readonly candidateRoles: ReadonlyArray<RoleCandidate>;
  readonly piiFlags: ReadonlyArray<PIIFlag>;
  readonly isPotentialKey: boolean;
}

export const ColumnProfileSchema = z.object({
  columnId: z.string(),
  header: z.string(),
  rawIndex: z.number().int().nonnegative(),
  inferredType: InferredTypeSchema,
  cardinality: z.number().int().nonnegative(),
  nullCount: z.number().int().nonnegative(),
  nonNullCount: z.number().int().nonnegative(),
  sampleValues: z.array(z.unknown()),
  candidateRoles: z.array(
    z.object({
      role: ColumnRoleSchema,
      confidence: z.number().min(0).max(1),
      reasons: z.array(z.string()),
    }),
  ),
  piiFlags: z.array(PIIFlagSchema),
  isPotentialKey: z.boolean(),
});

export type ColumnProfileInput = z.input<typeof ColumnProfileSchema>;