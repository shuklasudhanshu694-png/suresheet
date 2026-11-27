import { describe, expect, it } from 'vitest';

import { detectDateIssues } from '@core/issues/detectors/dates';
import type { ColumnProfile } from '@core/types';

function profile(
  columnId: string,
  inferredType: ColumnProfile['inferredType'],
  sampleValues: ReadonlyArray<unknown>,
  candidateRoles: ColumnProfile['candidateRoles'] = [],
): ColumnProfile {
  return {
    columnId,
    header: columnId,
    rawIndex: 0,
    inferredType,
    cardinality: sampleValues.length,
    nullCount: 0,
    nonNullCount: sampleValues.length,
    sampleValues,
    candidateRoles,
    piiFlags: [],
    isPotentialKey: false,
  };
}

describe('detectDateIssues', () => {
  it('does not classify ordinary text columns as invalid dates', () => {
    const product = profile(
      'product',
      'string',
      ['Widget', 'Gadget'],
      [{ role: 'product.name', confidence: 0.9, reasons: [] }],
    );

    expect(detectDateIssues([product], {})).toEqual([]);
  });

  it('checks a date column selected in the data contract', () => {
    const date = profile('date', 'string', ['2026-01-01', 'not-a-date']);

    expect(
      detectDateIssues([date], { roles: { date: 'time.date' } }).map((issue) => issue.type),
    ).toEqual(['invalid_date']);
  });
});
