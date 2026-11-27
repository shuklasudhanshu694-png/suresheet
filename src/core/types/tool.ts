import { z } from 'zod';

/**
 * Tool configuration — the answer to "what should this tool do on this file?".
 * Each tool has its own config type. The union `ToolConfig` is what a Recipe stores.
 */

export const TOOL_ID_VALUES = [
  'cleaning',
  'formulas',
  'pivot',
  'formatting',
  'charts',
  'automation',
] as const;

export type ToolId = (typeof TOOL_ID_VALUES)[number];
export const ToolIdSchema = z.enum(TOOL_ID_VALUES);

export interface AggregationSpec {
  readonly columnId: string;
  readonly op: 'sum' | 'count' | 'avg' | 'min' | 'max' | 'count_distinct' | 'pct_of_total' | 'running_total';
}

export const AggregationSpecSchema = z.object({
  columnId: z.string(),
  op: z.enum(['sum', 'count', 'avg', 'min', 'max', 'count_distinct', 'pct_of_total', 'running_total']),
});

export interface CleaningConfig {
  readonly trimText: ReadonlyArray<string>;
  readonly caseFold: ReadonlyArray<string>;
  readonly coerceNumbers: ReadonlyArray<string>;
  readonly parseDates: Readonly<Record<string, string>>;
  readonly dedupe: ReadonlyArray<{
    readonly keyColumns: ReadonlyArray<string>;
    readonly strategy: 'first' | 'last' | 'aggregate' | 'error';
  }>;
}

export const CleaningConfigSchema = z.object({
  trimText: z.array(z.string()),
  caseFold: z.array(z.string()),
  coerceNumbers: z.array(z.string()),
  parseDates: z.record(z.string()),
  dedupe: z.array(
    z.object({
      keyColumns: z.array(z.string()),
      strategy: z.enum(['first', 'last', 'aggregate', 'error']),
    }),
  ),
});

export interface FormulasConfig {
  readonly calculatedColumns: ReadonlyArray<{
    readonly id: string;
    readonly name: string;
    readonly kind: 'sum' | 'ratio' | 'difference' | 'product' | 'date_diff' | 'percent';
    readonly inputs: ReadonlyArray<string>;
    readonly divideByZero?: 'blank' | 'NA' | 'zero';
  }>;
  readonly joins: ReadonlyArray<{
    readonly leftKey: string;
    readonly rightKey: string;
    readonly strategy: 'first' | 'last' | 'aggregate';
  }>;
}

export const FormulasConfigSchema = z.object({
  calculatedColumns: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      kind: z.enum(['sum', 'ratio', 'difference', 'product', 'date_diff', 'percent']),
      inputs: z.array(z.string()),
      divideByZero: z.enum(['blank', 'NA', 'zero']).optional(),
    }),
  ),
  joins: z.array(
    z.object({
      leftKey: z.string(),
      rightKey: z.string(),
      strategy: z.enum(['first', 'last', 'aggregate']),
    }),
  ),
});

export interface PivotConfig {
  readonly rowKeys: ReadonlyArray<string>;
  readonly colKeys: ReadonlyArray<string>;
  readonly values: ReadonlyArray<AggregationSpec>;
  readonly topN?: number;
  readonly dateBin?: 'day' | 'week' | 'month' | 'quarter' | 'year';
}

export const PivotConfigSchema = z.object({
  rowKeys: z.array(z.string()),
  colKeys: z.array(z.string()),
  values: z.array(AggregationSpecSchema),
  topN: z.number().int().positive().optional(),
  dateBin: z.enum(['day', 'week', 'month', 'quarter', 'year']).optional(),
});

export interface FormattingRule {
  readonly columnId: string;
  readonly kind: 'threshold' | 'status' | 'date' | 'duplicate';
  readonly direction: 'high_good' | 'high_bad' | 'none';
  readonly thresholds: Readonly<Record<string, number>>;
  readonly palette: 'red_green' | 'color_blind_safe' | 'monochrome';
}

export const FormattingRuleSchema = z.object({
  columnId: z.string(),
  kind: z.enum(['threshold', 'status', 'date', 'duplicate']),
  direction: z.enum(['high_good', 'high_bad', 'none']),
  thresholds: z.record(z.number()),
  palette: z.enum(['red_green', 'color_blind_safe', 'monochrome']),
});

export interface FormattingConfig {
  readonly rules: ReadonlyArray<FormattingRule>;
}

export const FormattingConfigSchema = z.object({
  rules: z.array(FormattingRuleSchema),
});

export interface ChartSpec {
  readonly id: string;
  readonly kind:
    | 'bar'
    | 'column'
    | 'stacked_bar'
    | 'stacked_column'
    | 'line'
    | 'area'
    | 'pie'
    | 'donut'
    | 'scatter'
    | 'bubble'
    | 'histogram'
    | 'pareto'
    | 'combo'
    | 'waterfall'
    | 'heatmap'
    | 'treemap'
    | 'funnel'
    | 'sparkline';
  readonly xKey: string;
  readonly yKeys: ReadonlyArray<string>;
  readonly aggregation?: 'sum' | 'count' | 'avg' | 'min' | 'max';
  readonly title: string;
  readonly topN?: number;
  readonly palette: 'default' | 'color_blind_safe' | 'monochrome';
}

export const ChartSpecSchema = z.object({
  id: z.string(),
  kind: z.enum([
    'bar',
    'column',
    'stacked_bar',
    'stacked_column',
    'line',
    'area',
    'pie',
    'donut',
    'scatter',
    'bubble',
    'histogram',
    'pareto',
    'combo',
    'waterfall',
    'heatmap',
    'treemap',
    'funnel',
    'sparkline',
  ]),
  xKey: z.string(),
  yKeys: z.array(z.string()),
  aggregation: z.enum(['sum', 'count', 'avg', 'min', 'max']).optional(),
  title: z.string(),
  topN: z.number().int().positive().optional(),
  palette: z.enum(['default', 'color_blind_safe', 'monochrome']),
});

export interface ChartsConfig {
  readonly charts: ReadonlyArray<ChartSpec>;
}

export const ChartsConfigSchema = z.object({
  charts: z.array(ChartSpecSchema),
});

export interface AutomationConfig {
  readonly recipeId: string;
  readonly enforcedSemantics: boolean;
}

export const AutomationConfigSchema = z.object({
  recipeId: z.string(),
  enforcedSemantics: z.boolean(),
});

export interface ToolConfigMap {
  readonly cleaning?: CleaningConfig;
  readonly formulas?: FormulasConfig;
  readonly pivot?: PivotConfig;
  readonly formatting?: FormattingConfig;
  readonly charts?: ChartsConfig;
  readonly automation?: AutomationConfig;
}

export const ToolConfigMapSchema = z.object({
  cleaning: CleaningConfigSchema.optional(),
  formulas: FormulasConfigSchema.optional(),
  pivot: PivotConfigSchema.optional(),
  formatting: FormattingConfigSchema.optional(),
  charts: ChartsConfigSchema.optional(),
  automation: AutomationConfigSchema.optional(),
});