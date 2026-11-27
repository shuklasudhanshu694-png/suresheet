import { describe, expect, it } from 'vitest';

import { dedupe } from '@core/transforms/dedupe';

describe('dedupe', () => {
  it('keeps first of duplicates', () => {
    const rows = [
      ['A', 100],
      ['A', 200],
      ['B', 300],
    ];
    const r = dedupe(rows, { keyColumns: [0], valueColumns: [], strategy: 'first' }, [1, 2, 3]);
    expect(r.rows).toHaveLength(2);
    expect(r.removedCount).toBe(1);
    expect(r.rows[0]?.[1]).toBe(100);
  });

  it('keeps last of duplicates', () => {
    const rows = [['A', 100], ['A', 200]];
    const r = dedupe(rows, { keyColumns: [0], valueColumns: [], strategy: 'last' }, [1, 2]);
    expect(r.rows[0]?.[1]).toBe(200);
  });

  it('aggregates duplicates', () => {
    const rows = [['A', 100], ['A', 200]];
    const r = dedupe(rows, { keyColumns: [0], valueColumns: [1], strategy: 'aggregate' }, [1, 2]);
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0]?.[1]).toBe(300);
  });

  it('reports group count', () => {
    const rows = [['A', 1], ['A', 2], ['B', 3], ['B', 4]];
    const r = dedupe(rows, { keyColumns: [0], valueColumns: [], strategy: 'first' }, [1, 2, 3, 4]);
    expect(r.groups).toBe(2);
  });
});