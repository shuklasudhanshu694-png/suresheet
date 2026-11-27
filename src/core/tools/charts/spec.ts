import type { ChartSpec } from '@core/types';

export const CHARTS_TOOL = {
  id: 'charts',
  label: 'Charts & Dashboard',
  description: 'Auto bar, line, pie + one-page dashboard.',
  icon: '📈',
} as const;

export interface ChartSeries {
  readonly name: string;
  readonly data: ReadonlyArray<number | null>;
}

export interface ChartSpecWithData {
  readonly spec: ChartSpec;
  readonly categories: ReadonlyArray<string>;
  readonly series: ReadonlyArray<ChartSeries>;
  readonly warnings: ReadonlyArray<string>;
}

export type ChartKind = ChartSpec['kind'];