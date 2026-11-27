import { describe, expect, it } from 'vitest';

import { recommendCharts } from '@core/tools/charts/recommend';
import { buildChartData } from '@core/tools/charts/buildData';
import { toChartSpec } from '@core/tools/charts/recommend';
import type { TabularData } from '@core/types';

function makeTable(): TabularData {
  return {
    headers: ['Date', 'Category', 'Amount'],
    sourceColumnIds: ['col-0', 'col-1', 'col-2'],
    rows: [
      [new Date('2026-01-01'), 'A', 100],
      [new Date('2026-01-02'), 'B', 200],
      [new Date('2026-02-01'), 'A', 300],
    ],
    rowNumbers: [2, 3, 4],
    columnTypes: ['date', 'string', 'number'],
  };
}

describe('recommendCharts', () => {
  it('recommends line chart when date is present', () => {
    const recs = recommendCharts({
      table: makeTable(),
      roles: {
        'col-0': 'time.date',
        'col-1': 'product.category',
        'col-2': 'metric.amount',
      },
    });
    const line = recs.find((r) => r.kind === 'line');
    expect(line).toBeDefined();
    expect(line?.dimensionColumnId).toBe('col-0');
  });

  it('recommends bar chart for categories', () => {
    const recs = recommendCharts({
      table: makeTable(),
      roles: {
        'col-0': 'time.date',
        'col-1': 'product.category',
        'col-2': 'metric.amount',
      },
    });
    const bar = recs.find((r) => r.kind === 'bar');
    expect(bar).toBeDefined();
    expect(bar?.dimensionColumnId).toBe('col-1');
  });
});

describe('buildChartData', () => {
  it('groups and sums for bar charts', () => {
    const table = makeTable();
    const spec = toChartSpec({
      kind: 'bar',
      dimensionColumnId: 'col-1',
      measureColumnId: 'col-2',
      title: 'Amount by category',
      aggregation: 'sum',
      warnings: [],
    });
    const data = buildChartData({ table, spec });
    expect(data.categories.length).toBeGreaterThan(0);
    expect(data.series[0]?.data.length).toBe(data.categories.length);
  });
});