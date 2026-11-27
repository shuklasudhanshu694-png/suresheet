import { describe, expect, it } from 'vitest';

import { compareFingerprints } from '@core/tools/automation/fingerprint';
import type { SchemaFingerprint } from '@core/tools/automation/fingerprint';

function fp(columns: ReadonlyArray<{ header: string; inferredType: string }>): SchemaFingerprint {
  return {
    version: 1,
    sheetName: 'Sheet1',
    columns,
    hash: 'test-hash',
  };
}

describe('compareFingerprints', () => {
  it('returns match when identical', () => {
    const a = fp([{ header: 'name', inferredType: 'string' }]);
    const b = fp([{ header: 'name', inferredType: 'string' }]);
    expect(compareFingerprints(a, b).status).toBe('match');
  });

  it('detects missing columns', () => {
    const a = fp([
      { header: 'name', inferredType: 'string' },
      { header: 'amount', inferredType: 'number' },
    ]);
    const b = fp([{ header: 'name', inferredType: 'string' }]);
    const result = compareFingerprints(a, b);
    expect(result.status).toBe('drift');
    expect(result.missingColumns).toContain('amount');
  });

  it('detects extra columns', () => {
    const a = fp([{ header: 'name', inferredType: 'string' }]);
    const b = fp([
      { header: 'name', inferredType: 'string' },
      { header: 'extra', inferredType: 'string' },
    ]);
    const result = compareFingerprints(a, b);
    expect(result.status).toBe('drift');
    expect(result.extraColumns).toContain('extra');
  });

  it('detects type changes', () => {
    const a = fp([{ header: 'amount', inferredType: 'number' }]);
    const b = fp([{ header: 'amount', inferredType: 'string' }]);
    const result = compareFingerprints(a, b);
    expect(result.status).toBe('drift');
    expect(result.typeChanges).toHaveLength(1);
  });
});