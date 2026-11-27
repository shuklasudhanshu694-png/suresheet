import { describe, expect, it } from 'vitest';

import type { TabularData } from '@core/types';
import { computePivot } from '@core/tools/pivot/write';

function makeTable(): TabularData {
  return {
    headers: ['Category', 'Amount'],
    sourceColumnIds: ['col-0', 'col-1'],
    rows: [
      ['A', 100],
      ['A', 200],
      ['B', 300],
      ['B', 400],
    ],
    rowNumbers: [2, 3, 4, 5],
    columnTypes: ['string', 'number'],
  };
}

describe('computePivot', () => {
  it('groups and sums', () => {
    const result = computePivot({
      table: makeTable(),
      config: { rowKeys: ['col-0'], colKeys: [], values: [{ columnId: 'col-1', op: 'sum' }] },
    });
    expect(result).not.toBeNull();
    expect(result?.rowHeaders).toEqual(['A', 'B']);
    expect(result?.rowTotals[0]?.value).toBe(300);
    expect(result?.rowTotals[1]?.value).toBe(700);
    expect(result?.grandTotal.value).toBe(1000);
  });

  it('counts', () => {
    const result = computePivot({
      table: makeTable(),
      config: { rowKeys: ['col-0'], colKeys: [], values: [{ columnId: 'col-1', op: 'count' }] },
    });
    expect(result?.rowTotals[0]?.value).toBe(2);
  });

  it('averages', () => {
    const result = computePivot({
      table: makeTable(),
      config: { rowKeys: ['col-0'], colKeys: [], values: [{ columnId: 'col-1', op: 'avg' }] },
    });
    expect(result?.rowTotals[0]?.value).toBe(150);
  });

  it('returns null for empty config', () => {
    const result = computePivot({
      table: makeTable(),
      config: { rowKeys: [], colKeys: [], values: [] },
    });
    expect(result).toBeNull();
  });
});