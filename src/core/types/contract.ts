import { z } from 'zod';

import { ColumnRoleSchema } from './column';

/**
 * The Data Contract — the single source of truth for how SheetSure
 * interprets a file. Nothing runs before it is confirmed.
 */

export const DATE_FORMAT_VALUES = [
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'YYYY-MM-DD',
  'DD-MM-YYYY',
  'MMM YYYY',
  'YYYY-MM',
  'unknown',
] as const;
export type DateFormat = (typeof DATE_FORMAT_VALUES)[number];
export const DateFormatSchema = z.enum(DATE_FORMAT_VALUES);

export const CURRENCY_VALUES = ['INR', 'USD', 'EUR', 'GBP', 'AED', 'OTHER', 'NONE'] as const;
export type CurrencyCode = (typeof CURRENCY_VALUES)[number];
export const CurrencySchema = z.enum(CURRENCY_VALUES);

export const NEGATIVE_MEANING_VALUES = ['loss', 'return', 'discount', 'refund', 'unknown'] as const;
export type NegativeMeaning = (typeof NEGATIVE_MEANING_VALUES)[number];
export const NegativeMeaningSchema = z.enum(NEGATIVE_MEANING_VALUES);

export const ZERO_MEANING_VALUES = ['not_sold', 'not_entered', 'cancelled', 'real_zero'] as const;
export type ZeroMeaning = (typeof ZERO_MEANING_VALUES)[number];
export const ZeroMeaningSchema = z.enum(ZERO_MEANING_VALUES);

export const BLANK_MEANING_VALUES = ['missing', 'zero', 'not_applicable'] as const;
export type BlankMeaning = (typeof BLANK_MEANING_VALUES)[number];
export const BlankMeaningSchema = z.enum(BLANK_MEANING_VALUES);

export const BLANK_POLICY_VALUES = ['zero', 'skip', 'NA'] as const;
export type BlankPolicy = (typeof BLANK_POLICY_VALUES)[number];
export const BlankPolicySchema = z.enum(BLANK_POLICY_VALUES);

export const DIVIDE_BY_ZERO_VALUES = ['blank', 'NA', 'zero'] as const;
export type DivideByZero = (typeof DIVIDE_BY_ZERO_VALUES)[number];
export const DivideByZeroSchema = z.enum(DIVIDE_BY_ZERO_VALUES);

export interface Semantics {
  readonly dateFormat?: DateFormat;
  readonly currency?: CurrencyCode;
  readonly units?: string;
  readonly negativeMeaning?: NegativeMeaning;
  readonly zeroMeaning?: ZeroMeaning;
  readonly blankMeaning?: BlankMeaning;
  readonly blankPolicy?: BlankPolicy;
  readonly divideByZero?: DivideByZero;
  readonly percentMode?: 'fraction' | 'whole' | 'raw';
}

export const SemanticsSchema = z.object({
  dateFormat: DateFormatSchema.optional(),
  currency: CurrencySchema.optional(),
  units: z.string().optional(),
  negativeMeaning: NegativeMeaningSchema.optional(),
  zeroMeaning: ZeroMeaningSchema.optional(),
  blankMeaning: BlankMeaningSchema.optional(),
  blankPolicy: BlankPolicySchema.optional(),
  divideByZero: DivideByZeroSchema.optional(),
  percentMode: z.enum(['fraction', 'whole', 'raw']).optional(),
});

export interface AliasMaps {
  readonly statuses?: Readonly<Record<string, string>>;
  readonly categories?: Readonly<Record<string, string>>;
  readonly cities?: Readonly<Record<string, string>>;
  readonly gender?: Readonly<Record<string, string>>;
  readonly products?: Readonly<Record<string, string>>;
}

export const AliasMapsSchema = z.object({
  statuses: z.record(z.string()).optional(),
  categories: z.record(z.string()).optional(),
  cities: z.record(z.string()).optional(),
  gender: z.record(z.string()).optional(),
  products: z.record(z.string()).optional(),
});

export interface Exclusions {
  readonly cancelStatuses?: ReadonlyArray<string>;
  readonly returnStatuses?: ReadonlyArray<string>;
  readonly excludeSubtotalRows?: boolean;
  readonly excludeHiddenRows?: boolean;
}

export const ExclusionsSchema = z.object({
  cancelStatuses: z.array(z.string()).optional(),
  returnStatuses: z.array(z.string()).optional(),
  excludeSubtotalRows: z.boolean().optional(),
  excludeHiddenRows: z.boolean().optional(),
});

export interface CellRange {
  readonly from: string;
  readonly to: string;
}

export const CellRangeSchema = z.object({
  from: z.string().regex(/^[A-Z]+\d+$/),
  to: z.string().regex(/^[A-Z]+\d+$/),
});

export interface DataContract {
  readonly version: 1;
  readonly sheetName: string;
  readonly headerRow: number;
  readonly range: CellRange;
  readonly roles: Readonly<Record<string, z.infer<typeof ColumnRoleSchema>>>;
  readonly semantics: Semantics;
  readonly aliasMaps: AliasMaps;
  readonly exclusions: Exclusions;
  readonly thresholds: Readonly<Record<string, number>>;
  readonly fingerprint: string;
}

export const DataContractSchema = z.object({
  version: z.literal(1),
  sheetName: z.string().min(1),
  headerRow: z.number().int().nonnegative(),
  range: CellRangeSchema,
  roles: z.record(ColumnRoleSchema),
  semantics: SemanticsSchema,
  aliasMaps: AliasMapsSchema,
  exclusions: ExclusionsSchema,
  thresholds: z.record(z.number()),
  fingerprint: z.string().min(1),
});