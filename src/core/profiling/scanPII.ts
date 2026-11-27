import type { CellValue, PIIFlag } from '@core/types';

interface ValueSample {
  readonly value: CellValue;
}

const EMAIL_RE = /^[\w.+-]+@[\w-]+\.[\w.-]{2,}$/;
const PHONE_RE = /^\+?\d[\d\s-]{8,}\d$/;
const AADHAAR_RE = /^\d{4}\s?\d{4}\s?\d{4}$/;
const PAN_RE = /^[A-Z]{5}\d{4}[A-Z]$/i;
const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z]\d[ZX][A-Z\d]$/i;
const PINCODE_RE = /^\d{6}$/;

export function scanPII(values: ReadonlyArray<ValueSample>): ReadonlyArray<PIIFlag> {
  const flags = new Set<PIIFlag>();
  for (const { value } of values) {
    if (typeof value === 'number') continue;
    if (typeof value !== 'string') continue;
    const trimmed = value.trim();
    if (trimmed.length === 0) continue;

    if (EMAIL_RE.test(trimmed)) flags.add('email');
    if (PHONE_RE.test(trimmed) && trimmed.replace(/\D/g, '').length >= 10) flags.add('phone');
    if (AADHAAR_RE.test(trimmed)) flags.add('aadhaar');
    if (PAN_RE.test(trimmed)) flags.add('pan');
    if (GSTIN_RE.test(trimmed)) flags.add('gstin');
    if (PINCODE_RE.test(trimmed) && /^[1-9]/.test(trimmed)) flags.add('pincode');
  }
  return Array.from(flags);
}