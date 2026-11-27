import { describe, expect, it } from 'vitest';

import { profileColumn, profileSheet } from '@core/profiling/profileColumn';
import type { RawSheet } from '@core/types';

function makeSheet(cells: RawSheet['cells'], rowCount: number, columnCount: number): RawSheet {
  return {
    name: 'Sheet1',
    index: 0,
    hidden: false,
    veryHidden: false,
    rowCount,
    columnCount,
    cells,
    merges: [],
    hiddenRows: [],
    hiddenCols: [],
    headerCandidates: [1],
  };
}

describe('profileColumn', () => {
  it('infers number type', () => {
    const profile = profileColumn({
      columnId: 'c1',
      header: 'Amount',
      rawIndex: 0,
      values: [
        { row: 2, value: 100 },
        { row: 3, value: 200 },
        { row: 4, value: 300 },
      ],
      totalRows: 3,
    });
    expect(profile.inferredType).toBe('number');
    expect(profile.candidateRoles[0]?.role).toBe('metric.amount');
  });

  it('detects email PII flags', () => {
    const profile = profileColumn({
      columnId: 'c1',
      header: 'Contact',
      rawIndex: 0,
      values: [
        { row: 2, value: 'a@b.com' },
        { row: 3, value: 'c@d.org' },
      ],
      totalRows: 2,
    });
    expect(profile.piiFlags).toContain('email');
    expect(profile.candidateRoles[0]?.role).toBe('person.email');
  });

  it('counts nulls from totalRows', () => {
    const profile = profileColumn({
      columnId: 'c1',
      header: 'Notes',
      rawIndex: 0,
      values: [{ row: 2, value: 'hello' }],
      totalRows: 5,
    });
    expect(profile.nullCount).toBe(4);
    expect(profile.nonNullCount).toBe(1);
  });
});

describe('profileSheet', () => {
  it('profiles every column with header row excluded', () => {
    const sheet = makeSheet(
      [
        { row: 1, col: 1, value: 'Name', type: 'string' },
        { row: 1, col: 2, value: 'Amount', type: 'string' },
        { row: 2, col: 1, value: 'Aman', type: 'string' },
        { row: 2, col: 2, value: 100, type: 'number' },
        { row: 3, col: 1, value: 'Rahul', type: 'string' },
        { row: 3, col: 2, value: 200, type: 'number' },
      ],
      3,
      2,
    );
    const profiles = profileSheet({ sheet, headerRow: 1 });
    expect(profiles).toHaveLength(2);
    expect(profiles[0]?.header).toBe('Name');
    expect(profiles[1]?.header).toBe('Amount');
    expect(profiles[1]?.inferredType).toBe('number');
    expect(profiles[1]?.candidateRoles[0]?.role).toBe('metric.amount');
  });
});