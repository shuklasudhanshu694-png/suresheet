import type { IssueType, Severity } from '@core/types';

export interface IssueMetadata {
  readonly type: IssueType;
  readonly defaultSeverity: Severity;
  readonly title: string;
  readonly description: string;
}

/**
 * Master registry of issue types.
 * Each detector (added in Week 2) reads severity from here unless it overrides.
 * Adding a new issue type must be done here AND in types/issue.ts ISSUE_TYPE_VALUES.
 */
export const ISSUE_METADATA: Readonly<Record<IssueType, IssueMetadata>> = {
  text_number: {
    type: 'text_number',
    defaultSeverity: 'warn',
    title: 'Number stored as text',
    description: 'These cells look like numbers but are stored as text. Sums will fail silently.',
  },
  currency_symbol: {
    type: 'currency_symbol',
    defaultSeverity: 'warn',
    title: 'Currency symbols detected',
    description: 'Values contain currency symbols or thousands separators.',
  },
  ambiguous_date: {
    type: 'ambiguous_date',
    defaultSeverity: 'block',
    title: 'Ambiguous date format',
    description: 'Dates could be read as DD/MM/YYYY or MM/DD/YYYY.',
  },
  invalid_date: {
    type: 'invalid_date',
    defaultSeverity: 'warn',
    title: 'Invalid date',
    description: 'Some cells are not valid dates.',
  },
  header_row: {
    type: 'header_row',
    defaultSeverity: 'info',
    title: 'Header row not obvious',
    description: 'The header row is not the first row. Confirm which row holds the headers.',
  },
  merged_cells: {
    type: 'merged_cells',
    defaultSeverity: 'warn',
    title: 'Merged cells',
    description: 'Merged cells break formulas and pivots. Choose how to fill them.',
  },
  hidden_rows: {
    type: 'hidden_rows',
    defaultSeverity: 'warn',
    title: 'Hidden rows or columns',
    description: 'Hidden data may be included in calculations.',
  },
  subtotal_rows: {
    type: 'subtotal_rows',
    defaultSeverity: 'warn',
    title: 'Subtotal rows',
    description: 'Subtotal rows will be double-counted if included.',
  },
  percent_vs_number: {
    type: 'percent_vs_number',
    defaultSeverity: 'warn',
    title: 'Percentage or number?',
    description: 'Values could be percentages or raw numbers.',
  },
  negative_meaning: {
    type: 'negative_meaning',
    defaultSeverity: 'warn',
    title: 'Negative value meaning',
    description: 'Negative values could mean loss, return, discount, or refund.',
  },
  zero_meaning: {
    type: 'zero_meaning',
    defaultSeverity: 'info',
    title: 'Zero meaning',
    description: 'Zero could mean not sold, not entered, cancelled, or a real zero.',
  },
  blank_policy: {
    type: 'blank_policy',
    defaultSeverity: 'warn',
    title: 'Blank cells in numbers',
    description: 'Blank cells will affect averages and totals.',
  },
  duplicate_key: {
    type: 'duplicate_key',
    defaultSeverity: 'block',
    title: 'Duplicate key',
    description: 'The key column has duplicate values.',
  },
  phone_format: {
    type: 'phone_format',
    defaultSeverity: 'info',
    title: 'Phone format varies',
    description: 'Phone numbers have inconsistent formats.',
  },
  division_by_zero: {
    type: 'division_by_zero',
    defaultSeverity: 'block',
    title: 'Division by zero risk',
    description: 'A calculated column has a denominator that can be zero or blank.',
  },
  mixed_units: {
    type: 'mixed_units',
    defaultSeverity: 'block',
    title: 'Mixed units',
    description: 'A column mixes units (kg, g, L). Totals will be wrong.',
  },
  city_synonyms: {
    type: 'city_synonyms',
    defaultSeverity: 'warn',
    title: 'City name variants',
    description: 'The same city appears with different spellings.',
  },
  month_grouping: {
    type: 'month_grouping',
    defaultSeverity: 'warn',
    title: 'Month grouping',
    description: 'Months appear as text, numbers, or names and will not group.',
  },
  year_mixing: {
    type: 'year_mixing',
    defaultSeverity: 'warn',
    title: 'Years mixed',
    description: 'Multiple years are present.',
  },
  category_synonyms: {
    type: 'category_synonyms',
    defaultSeverity: 'warn',
    title: 'Category variants',
    description: 'Categories have inconsistent spelling.',
  },
  blank_category: {
    type: 'blank_category',
    defaultSeverity: 'info',
    title: 'Blank categories',
    description: 'Some rows have no category.',
  },
  duplicate_names: {
    type: 'duplicate_names',
    defaultSeverity: 'block',
    title: 'Duplicate names',
    description: 'Two different entities share a name.',
  },
  status_synonyms: {
    type: 'status_synonyms',
    defaultSeverity: 'warn',
    title: 'Status synonyms',
    description: 'Statuses use different words for the same state.',
  },
  cancelled_orders: {
    type: 'cancelled_orders',
    defaultSeverity: 'warn',
    title: 'Cancelled orders',
    description: 'Cancelled / returned orders may be included in totals.',
  },
  mixed_currency: {
    type: 'mixed_currency',
    defaultSeverity: 'block',
    title: 'Mixed currencies',
    description: 'Amounts in multiple currencies cannot be summed.',
  },
  gender_synonyms: {
    type: 'gender_synonyms',
    defaultSeverity: 'info',
    title: 'Gender variants',
    description: 'Gender values use different spellings.',
  },
  product_code_change: {
    type: 'product_code_change',
    defaultSeverity: 'warn',
    title: 'Product code change',
    description: 'The same product appears under different codes.',
  },
  false_duplicate: {
    type: 'false_duplicate',
    defaultSeverity: 'block',
    title: 'False duplicate',
    description: 'Rows look duplicated but represent different entities.',
  },
  real_duplicate: {
    type: 'real_duplicate',
    defaultSeverity: 'warn',
    title: 'Real duplicate',
    description: 'Same entity appears with different details.',
  },
  blank_row_structure: {
    type: 'blank_row_structure',
    defaultSeverity: 'info',
    title: 'Blank rows present',
    description: 'Blank rows may be separators or may be noise.',
  },
  leading_zeros: {
    type: 'leading_zeros',
    defaultSeverity: 'warn',
    title: 'Leading zeros',
    description: 'Values with leading zeros will lose them if converted to numbers.',
  },
  name_order: {
    type: 'name_order',
    defaultSeverity: 'info',
    title: 'Name order',
    description: 'Names appear as "Surname, First" and "First Surname".',
  },
  extra_spaces: {
    type: 'extra_spaces',
    defaultSeverity: 'info',
    title: 'Extra spaces',
    description: 'Values contain extra or trailing whitespace.',
  },
  email_case: {
    type: 'email_case',
    defaultSeverity: 'info',
    title: 'Email case',
    description: 'Emails are inconsistent in case.',
  },
  pincode_as_number: {
    type: 'pincode_as_number',
    defaultSeverity: 'warn',
    title: 'Pincode as number',
    description: 'Pincodes stored as numbers may lose leading zeros.',
  },
  invalid_gst_pan: {
    type: 'invalid_gst_pan',
    defaultSeverity: 'warn',
    title: 'Invalid GST/PAN',
    description: 'Some GST or PAN values are not valid.',
  },
  address_format: {
    type: 'address_format',
    defaultSeverity: 'info',
    title: 'Address format',
    description: 'Addresses use different formats.',
  },
  multi_value_cell: {
    type: 'multi_value_cell',
    defaultSeverity: 'warn',
    title: 'Multiple values in one cell',
    description: 'Cells contain more than one value (e.g., two phone numbers).',
  },
  age_vs_dob: {
    type: 'age_vs_dob',
    defaultSeverity: 'info',
    title: 'Age vs date of birth',
    description: 'Some rows have age, some have DOB.',
  },
  mixed_language: {
    type: 'mixed_language',
    defaultSeverity: 'info',
    title: 'Mixed languages',
    description: 'Names appear in multiple languages.',
  },
  id_dash_format: {
    type: 'id_dash_format',
    defaultSeverity: 'info',
    title: 'ID format varies',
    description: 'IDs use dashes, spaces, or neither inconsistently.',
  },
  threshold_global: {
    type: 'threshold_global',
    defaultSeverity: 'info',
    title: 'Global threshold',
    description: 'Thresholds should be per-column, not universal.',
  },
  target_changes: {
    type: 'target_changes',
    defaultSeverity: 'info',
    title: 'Changing targets',
    description: 'The target changes over time.',
  },
  too_much_color: {
    type: 'too_much_color',
    defaultSeverity: 'info',
    title: 'Too much color',
    description: 'Coloring every cell hides insight.',
  },
  date_expiry: {
    type: 'date_expiry',
    defaultSeverity: 'info',
    title: 'Date expiry',
    description: 'Expiry rules need "today" and a date format.',
  },
  weekend_holiday: {
    type: 'weekend_holiday',
    defaultSeverity: 'info',
    title: 'Weekends and holidays',
    description: 'Absences on holidays should not be marked as failures.',
  },
  duplicate_highlight: {
    type: 'duplicate_highlight',
    defaultSeverity: 'info',
    title: 'Duplicate highlighting',
    description: 'Same-name different-entity rows should not be flagged as duplicates.',
  },
  wrong_chart: {
    type: 'wrong_chart',
    defaultSeverity: 'info',
    title: 'Chart type',
    description: 'The chart type does not suit the data.',
  },
  scale_outlier: {
    type: 'scale_outlier',
    defaultSeverity: 'info',
    title: 'Scale outlier',
    description: 'An outlier flattens the rest of the chart.',
  },
  wrong_axis: {
    type: 'wrong_axis',
    defaultSeverity: 'info',
    title: 'Wrong axis',
    description: 'The X-axis is not the intended category.',
  },
  date_order: {
    type: 'date_order',
    defaultSeverity: 'info',
    title: 'Date order',
    description: 'Dates are shown alphabetically instead of chronologically.',
  },
  too_many_series: {
    type: 'too_many_series',
    defaultSeverity: 'info',
    title: 'Too many series',
    description: 'The chart has more series than can be read.',
  },
  wrong_aggregation: {
    type: 'wrong_aggregation',
    defaultSeverity: 'warn',
    title: 'Wrong aggregation',
    description: 'The chart aggregates using the wrong function.',
  },
  schema_drift: {
    type: 'schema_drift',
    defaultSeverity: 'block',
    title: 'Schema drift',
    description: 'The new file does not match the saved recipe.',
  },
  column_order_change: {
    type: 'column_order_change',
    defaultSeverity: 'warn',
    title: 'Column order changed',
    description: 'Columns have been reordered.',
  },
  extra_sheet: {
    type: 'extra_sheet',
    defaultSeverity: 'info',
    title: 'Extra sheet',
    description: 'The file has an additional sheet.',
  },
  formula_vs_value: {
    type: 'formula_vs_value',
    defaultSeverity: 'warn',
    title: 'Formula vs value',
    description: 'Some cells contain formulas, not values.',
  },
  merged_header: {
    type: 'merged_header',
    defaultSeverity: 'warn',
    title: 'Merged header',
    description: 'The header row is merged across columns.',
  },
  multiple_tables: {
    type: 'multiple_tables',
    defaultSeverity: 'block',
    title: 'Multiple tables',
    description: 'The sheet contains more than one table.',
  },
  file_protected: {
    type: 'file_protected',
    defaultSeverity: 'block',
    title: 'Password-protected file',
    description: 'The file is password-protected and cannot be opened.',
  },
  macro_present: {
    type: 'macro_present',
    defaultSeverity: 'block',
    title: 'Macros present',
    description: 'The file contains macros. Save as .xlsx first.',
  },
  pii_present: {
    type: 'pii_present',
    defaultSeverity: 'warn',
    title: 'Personal data present',
    description: 'The file contains personal identifiers.',
  },
  large_file: {
    type: 'large_file',
    defaultSeverity: 'info',
    title: 'Large file',
    description: 'The file is large and may take longer to process.',
  },
  date_system_mismatch: {
    type: 'date_system_mismatch',
    defaultSeverity: 'warn',
    title: 'Date system mismatch',
    description: 'The workbook uses the 1904 date system.',
  },
};

export function metadataFor(type: IssueType): IssueMetadata {
  return ISSUE_METADATA[type];
}