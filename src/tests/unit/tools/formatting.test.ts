import { describe, expect, it } from 'vitest';

import { evaluateFormattingRules } from '@core/tools/formatting/rules';
import type { TabularData } from '@core/types';

function makeTable(rows: ReadonlyArray<ReadonlyArray<string | number>>): TabularData {
  return {
    headers: ['Profit'],
    sourceColumnIds: ['col-0'],
    rows: rows.map((r) => [...r]),
    rowNumbers: rows.map((_, i) => i + 2),
    columnTypes: ['number'],
  };
}

describe('evaluateFormattingRules', () => {
  it('colors negative profit as bad', () => {
    const table = makeTable([[-100], [50]]);
    const styles = evaluateFormattingRules({
      table,
      rules: [{
        columnId: 'col-0',
        kind: 'threshold',
        direction: 'high_good',
        thresholds: { warn: 0, fail: 0 },
        palette: 'red_green',
      }],
    });
    expect(styles[0]?.[0]?.fillArgb).toBe('FFFEE2E2');
    expect(styles[1]?.[0]?.fillArgb).toBe('FFD1FAE5');
  });

  it('uses color-blind palette when specified', () => {
    const table = makeTable([[-100]]);
    const styles = evaluateFormattingRules({
      table,
      rules: [{
        columnId: 'col-0',
        kind: 'threshold',
        direction: 'high_good',
        thresholds: { warn: 0, fail: 0 },
        palette: 'color_blind_safe',
      }],
    });
    expect(styles[0]?.[0]?.fillArgb).toBe('FFFFE4E6');
  });

  it('skips missing columns', () => {
    const table = makeTable([[10]]);
    const styles = evaluateFormattingRules({
      table,
      rules: [{
        columnId: 'missing-col',
        kind: 'threshold',
        direction: 'high_good',
        thresholds: {},
        palette: 'red_green',
      }],
    });
    expect(styles[0]).toEqual({});
  });
});