import type { ChartSpec, TabularData } from '@core/types';

import type { ChartSeries, ChartSpecWithData } from './spec';

export interface BuildChartDataInput {
  readonly table: TabularData;
  readonly spec: ChartSpec;
}

export function buildChartData(input: BuildChartDataInput): ChartSpecWithData {
  const { table, spec } = input;
  const xIdx = table.sourceColumnIds.indexOf(spec.xKey);
  const yIdx = table.sourceColumnIds.indexOf(spec.yKeys[0] ?? '');
  const warnings: string[] = [];

  if (xIdx < 0 || yIdx < 0) {
    return { spec, categories: [], series: [], warnings: ['Column not found'] };
  }

  const buckets = new Map<string, number[]>();
  const order: string[] = [];

  for (const row of table.rows) {
    const rawX = row[xIdx];
    const x = formatCategory(rawX, spec);
    if (!buckets.has(x)) {
      buckets.set(x, []);
      order.push(x);
    }
    const y = row[yIdx];
    if (typeof y === 'number' && Number.isFinite(y)) {
      buckets.get(x)?.push(y);
    }
  }

  let categories = order;
  let seriesData: Array<number | null> = categories.map((c) => {
    const values = buckets.get(c) ?? [];
    if (values.length === 0) return null;
    return aggregate(values, spec.aggregation ?? 'sum');
  });

  // Sort categories meaningfully
  if (spec.kind === 'line' || spec.kind === 'area') {
    categories = sortAsDates(categories);
    seriesData = categories.map((c) => {
      const values = buckets.get(c) ?? [];
      if (values.length === 0) return null;
      return aggregate(values, spec.aggregation ?? 'sum');
    });
  } else if (spec.kind === 'bar' || spec.kind === 'column' || spec.kind === 'pie' || spec.kind === 'donut') {
    const pairs = categories
      .map((c, i) => ({ c, v: seriesData[i] ?? null }))
      .sort((a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity))
      .slice(0, spec.topN ?? undefined);
    categories = pairs.map((p) => p.c);
    seriesData = pairs.map((p) => p.v);
  }

  // Guardrails
  if ((spec.kind === 'pie' || spec.kind === 'donut') && categories.length > 20) {
    warnings.push('Too many slices for a pie chart — consider a bar chart.');
  }
  if (categories.length === 0) {
    warnings.push('No data to display.');
  }

  const series: ChartSeries[] = [
    { name: spec.title, data: seriesData },
  ];

  return { spec, categories, series, warnings };
}

function formatCategory(value: unknown, spec: ChartSpec): string {
  if (value === null || value === undefined || value === '') return '(blank)';
  if (value instanceof Date) {
    if (spec.kind === 'line') {
      const y = value.getUTCFullYear();
      const m = String(value.getUTCMonth() + 1).padStart(2, '0');
      return `${y}-${m}`;
    }
    return value.toISOString().slice(0, 10);
  }
  return String(value);
}

function aggregate(values: ReadonlyArray<number>, op: 'sum' | 'count' | 'avg' | 'min' | 'max'): number {
  switch (op) {
    case 'count':
      return values.length;
    case 'avg':
      return values.reduce((a, b) => a + b, 0) / values.length;
    case 'min':
      return Math.min(...values);
    case 'max':
      return Math.max(...values);
    case 'sum':
    default:
      return values.reduce((a, b) => a + b, 0);
  }
}

function sortAsDates(categories: ReadonlyArray<string>): string[] {
  return [...categories].sort((a, b) => a.localeCompare(b));
}