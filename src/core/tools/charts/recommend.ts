import type { ChartSpec, ColumnRole, TabularData } from '@core/types';

import type { ChartKind } from './spec';

export const CHART_GUARDS = {
  pieMaxCategories: 20,
  seriesWarnThreshold: 15,
  barMaxCategories: 30,
  outlierRatioWarn: 10,
} as const;

export interface RecommendInput {
  readonly table: TabularData;
  readonly roles: Readonly<Record<string, ColumnRole>>;
}

export interface ChartRecommendation {
  readonly kind: ChartKind;
  readonly dimensionColumnId: string;
  readonly measureColumnId: string;
  readonly title: string;
  readonly aggregation: 'sum' | 'count' | 'avg';
  readonly warnings: ReadonlyArray<string>;
}

export function recommendCharts(input: RecommendInput): ReadonlyArray<ChartRecommendation> {
  const { table, roles } = input;
  const recommendations: ChartRecommendation[] = [];

  const dimensions: Array<{ id: string; role: ColumnRole; cardinality: number }> = [];
  const measures: Array<{ id: string; role: ColumnRole }> = [];

  for (let i = 0; i < table.sourceColumnIds.length; i++) {
    const colId = table.sourceColumnIds[i] ?? '';
    const role = roles[colId];
    if (!role) continue;
    if (role === 'time.date' || role === 'product.name' || role === 'product.category' || role === 'org.branch' || role === 'org.department' || role === 'org.subject' || role === 'person.name') {
      const distinct = countDistinct(table, i);
      dimensions.push({ id: colId, role, cardinality: distinct });
    } else if (role.startsWith('metric.')) {
      measures.push({ id: colId, role });
    }
  }

  if (measures.length === 0) return recommendations;
  const primaryMeasure = measures[0];
  if (!primaryMeasure) return recommendations;

  // Time dimension → line chart
  const timeDim = dimensions.find((d) => d.role === 'time.date');
  if (timeDim) {
    const warnings: string[] = [];
    if (timeDim.cardinality > CHART_GUARDS.barMaxCategories) {
      warnings.push('Consider grouping by month to reduce categories.');
    }
    recommendations.push({
      kind: 'line',
      dimensionColumnId: timeDim.id,
      measureColumnId: primaryMeasure.id,
      title: `${humanize(primaryMeasure.role)} over time`,
      aggregation: 'sum',
      warnings,
    });
  }

  // Categorical dimension → bar chart
  const catDim = dimensions.find((d) => d.role === 'product.category' || d.role === 'org.branch' || d.role === 'org.department' || d.role === 'org.subject');
  if (catDim) {
    recommendations.push({
      kind: 'bar',
      dimensionColumnId: catDim.id,
      measureColumnId: primaryMeasure.id,
      title: `${humanize(primaryMeasure.role)} by ${humanize(catDim.role)}`,
      aggregation: 'sum',
      warnings: [],
    });
  }

  // Product/name dimension → top-N bar chart
  const nameDim = dimensions.find((d) => d.role === 'product.name' || d.role === 'person.name');
  if (nameDim) {
    const warnings: string[] = [];
    if (nameDim.cardinality > CHART_GUARDS.barMaxCategories) {
      warnings.push(`Showing top 15 of ${nameDim.cardinality} ${humanize(nameDim.role)}`);
    }
    recommendations.push({
      kind: 'bar',
      dimensionColumnId: nameDim.id,
      measureColumnId: primaryMeasure.id,
      title: `Top ${humanize(nameDim.role)} by ${humanize(primaryMeasure.role)}`,
      aggregation: 'sum',
      warnings,
    });
  }

  return recommendations;
}

function countDistinct(table: TabularData, colIdx: number): number {
  const set = new Set<string>();
  for (const row of table.rows) {
    const v = row[colIdx];
    if (v === null || v === undefined || v === '') continue;
    set.add(String(v));
  }
  return set.size;
}

function humanize(role: string): string {
  const parts = role.split('.');
  const last = parts[parts.length - 1] ?? role;
  return last.charAt(0).toUpperCase() + last.slice(1);
}

export function toChartSpec(rec: ChartRecommendation): ChartSpec {
  return {
    id: `chart-${rec.kind}-${rec.dimensionColumnId}-${rec.measureColumnId}`,
    kind: rec.kind,
    xKey: rec.dimensionColumnId,
    yKeys: [rec.measureColumnId],
    aggregation: rec.aggregation,
    title: rec.title,
    palette: 'color_blind_safe',
    topN: rec.kind === 'bar' ? 15 : undefined,
  };
}