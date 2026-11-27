import { z } from 'zod';

/**
 * Issues are the visible surface of ambiguity.
 * Every detector produces issues; every issue has evidence and resolutions.
 * Nothing is applied without an explicit chosen resolution.
 */

export const SEVERITY_VALUES = ['info', 'warn', 'block'] as const;
export type Severity = (typeof SEVERITY_VALUES)[number];
export const SeveritySchema = z.enum(SEVERITY_VALUES);

export const ISSUE_TYPE_VALUES = [
  // formulas
  'text_number',
  'currency_symbol',
  'ambiguous_date',
  'invalid_date',
  'header_row',
  'merged_cells',
  'hidden_rows',
  'subtotal_rows',
  'percent_vs_number',
  'negative_meaning',
  'zero_meaning',
  'blank_policy',
  'duplicate_key',
  'phone_format',
  'division_by_zero',
  'mixed_units',
  // pivot
  'city_synonyms',
  'month_grouping',
  'year_mixing',
  'category_synonyms',
  'blank_category',
  'duplicate_names',
  'status_synonyms',
  'cancelled_orders',
  'mixed_currency',
  'gender_synonyms',
  'product_code_change',
  // cleaning
  'false_duplicate',
  'real_duplicate',
  'blank_row_structure',
  'leading_zeros',
  'name_order',
  'extra_spaces',
  'email_case',
  'pincode_as_number',
  'invalid_gst_pan',
  'address_format',
  'multi_value_cell',
  'age_vs_dob',
  'mixed_language',
  'id_dash_format',
  // formatting
  'threshold_global',
  'target_changes',
  'too_much_color',
  'date_expiry',
  'weekend_holiday',
  'duplicate_highlight',
  // charts
  'wrong_chart',
  'scale_outlier',
  'wrong_axis',
  'date_order',
  'too_many_series',
  'wrong_aggregation',
  // automation
  'schema_drift',
  'column_order_change',
  'extra_sheet',
  'formula_vs_value',
  'merged_header',
  'multiple_tables',
  'file_protected',
  'macro_present',
  'pii_present',
  'large_file',
  'date_system_mismatch',
] as const;

export type IssueType = (typeof ISSUE_TYPE_VALUES)[number];
export const IssueTypeSchema = z.enum(ISSUE_TYPE_VALUES);

export interface Resolution {
  readonly id: string;
  readonly label: string;
  readonly value: unknown;
  readonly isDefault?: boolean;
  readonly destructive?: boolean;
}

export const ResolutionSchema = z.object({
  id: z.string(),
  label: z.string(),
  value: z.unknown(),
  isDefault: z.boolean().optional(),
  destructive: z.boolean().optional(),
});

export interface Issue {
  readonly id: string;
  readonly type: IssueType;
  readonly severity: Severity;
  readonly title: string;
  readonly description: string;
  readonly columnId?: string;
  readonly rowIndexes?: ReadonlyArray<number>;
  readonly evidence: Readonly<Record<string, unknown>>;
  readonly suggestions: ReadonlyArray<Resolution>;
  readonly chosenResolutionId?: string;
}

export const IssueSchema = z.object({
  id: z.string(),
  type: IssueTypeSchema,
  severity: SeveritySchema,
  title: z.string(),
  description: z.string(),
  columnId: z.string().optional(),
  rowIndexes: z.array(z.number().int().nonnegative()).optional(),
  evidence: z.record(z.unknown()),
  suggestions: z.array(ResolutionSchema),
  chosenResolutionId: z.string().optional(),
});