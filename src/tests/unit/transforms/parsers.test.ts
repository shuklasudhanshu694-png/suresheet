import { describe, expect, it } from 'vitest';

import { parseNumber, parseNumberValue } from '@core/transforms/parseNumber';
import { parseDate, parseDateValue } from '@core/transforms/parseDate';

describe('parseNumberValue', () => {
  it('parses plain numbers', () => {
    expect(parseNumberValue('100', true)).toEqual({ value: 100, changed: true });
  });
  it('strips currency and commas', () => {
    expect(parseNumberValue('₹5,000.50', true)).toEqual({ value: 5000.5, changed: true });
  });
  it('handles parentheses as negative', () => {
    expect(parseNumberValue('(500)', true)).toEqual({ value: -500, changed: true });
  });
  it('returns null for non-numeric', () => {
    expect(parseNumberValue('abc', true)).toEqual({ value: null, changed: false });
  });
  it('preserves existing numbers', () => {
    expect(parseNumberValue(42, true)).toEqual({ value: 42, changed: false });
  });
});

describe('parseDateValue', () => {
  it('parses ISO', () => {
    const r = parseDateValue('2026-01-15', 'auto');
    expect(r.value?.toISOString()).toBe('2026-01-15T00:00:00.000Z');
  });
  it('detects ambiguity', () => {
    const r = parseDateValue('01/02/2026', 'auto');
    expect(r.ambiguous).toBe(true);
  });
  it('prefers explicit format', () => {
    const r = parseDateValue('01/02/2026', 'DD/MM/YYYY');
    expect(r.format).toBe('DD/MM/YYYY');
    expect(r.ambiguous).toBe(false);
  });
  it('rejects invalid dates', () => {
    const r = parseDateValue('31/02/2026', 'auto');
    expect(r.value).toBeNull();
  });
});

describe('parseNumber', () => {
  it('converts text numbers column', () => {
    const rows = [['₹100'], ['₹200']];
    const r = parseNumber(rows, { columnIndexes: [0], allowCurrency: true, treatBlankAsZero: false });
    expect(r.rows[0]?.[0]).toBe(100);
    expect(r.rows[1]?.[0]).toBe(200);
    expect(r.converted).toBe(2);
  });
});

describe('parseDate', () => {
  it('parses per preferred format', () => {
    const rows = [['01/02/2026']];
    const r = parseDate(rows, { columnIndexes: [0], preferredFormat: 'DD/MM/YYYY' });
    expect(r.rows[0]?.[0]).toBeInstanceOf(Date);
    expect(r.ambiguousDetected).toBe(false);
  });
});