import { describe, expect, it } from 'vitest';

import { matchRoles } from '@core/roles/roleMatcher';

describe('matchRoles', () => {
  it('matches "amount" header to metric.amount', () => {
    const roles = matchRoles({
      header: 'Amount',
      inferredType: 'number',
      samples: [{ value: 100 }, { value: 200 }],
      cardinality: 2,
    });
    expect(roles[0]?.role).toBe('metric.amount');
    expect(roles[0]?.confidence).toBeGreaterThan(0.5);
  });

  it('matches "Customer Name" to person.name', () => {
    const roles = matchRoles({
      header: 'Customer Name',
      inferredType: 'string',
      samples: [{ value: 'Aman' }, { value: 'Rahul' }],
      cardinality: 2,
    });
    expect(roles[0]?.role).toBe('person.name');
  });

  it('matches email values even with ambiguous header', () => {
    const roles = matchRoles({
      header: 'Contact',
      inferredType: 'string',
      samples: [{ value: 'a@b.com' }, { value: 'c@d.org' }],
      cardinality: 2,
    });
    const emailRole = roles.find((r) => r.role === 'person.email');
    expect(emailRole).toBeDefined();
    expect(emailRole?.confidence).toBeGreaterThan(0.3);
  });

  it('returns unknown for unrecognised columns', () => {
    const roles = matchRoles({
      header: 'xyzxyz',
      inferredType: 'string',
      samples: [{ value: 'qwerty' }],
      cardinality: 1,
    });
    expect(roles[0]?.role).toBe('unknown');
    expect(roles[0]?.confidence).toBe(0);
  });

  it('filters out type-incompatible candidates', () => {
    const roles = matchRoles({
      header: 'Date',
      inferredType: 'number',
      samples: [{ value: 100 }],
      cardinality: 1,
    });
    // 'time.date' is incompatible with number type
    expect(roles.find((r) => r.role === 'time.date')).toBeUndefined();
  });
});