/**
 * Output safety utilities.
 * - Neutralize spreadsheet formula injection (OWASP).
 * - Sanitize Excel sheet names.
 * - Conservative PII redaction for previews and audit logs.
 */

const DANGEROUS_PREFIXES = ['=', '+', '-', '@', '\t', '\r'] as const;

export function containsFormulaRisk(value: string): boolean {
  if (value.length === 0) return false;
  const first = value.charAt(0);
  return (DANGEROUS_PREFIXES as ReadonlyArray<string>).includes(first);
}

export function neutralizeFormula(value: string): string {
  return containsFormulaRisk(value) ? `'${value}` : value;
}

export function neutralizeRow(row: ReadonlyArray<unknown>): ReadonlyArray<unknown> {
  return row.map((cell) => (typeof cell === 'string' ? neutralizeFormula(cell) : cell));
}

const INVALID_SHEET_CHARS = /[\\/?*[\]:]/g;

export function sanitizeSheetName(name: string): string {
  const cleaned = name.replace(INVALID_SHEET_CHARS, '_').trim();
  return (cleaned || 'Sheet').slice(0, 31);
}

const EMAIL_RE = /\b[\w.+-]+@[\w-]+\.[\w.-]{2,}\b/g;
const PHONE_RE = /(?:\+?\d[\d\s-]{8,}\d)/g;
const AADHAAR_RE = /\b\d{4}\s?\d{4}\s?\d{4}\b/g;
const PAN_RE = /\b[A-Z]{5}\d{4}[A-Z]\b/g;

export interface RedactOptions {
  readonly emails?: boolean;
  readonly phones?: boolean;
  readonly aadhaar?: boolean;
  readonly pan?: boolean;
}

export function redactPII(input: string, options: RedactOptions = {}): string {
  const opts: Required<RedactOptions> = {
    emails: options.emails ?? true,
    phones: options.phones ?? true,
    aadhaar: options.aadhaar ?? true,
    pan: options.pan ?? true,
  };
  let out = input;
  if (opts.emails) out = out.replace(EMAIL_RE, '[email]');
  if (opts.aadhaar) out = out.replace(AADHAAR_RE, '[aadhaar]');
  if (opts.pan) out = out.replace(PAN_RE, '[pan]');
  if (opts.phones) out = out.replace(PHONE_RE, '[phone]');
  return out;
}

export function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value, (_k, v) => {
      if (typeof v === 'bigint') return v.toString();
      if (v instanceof Error) return { name: v.name, message: v.message };
      return v;
    });
  } catch {
    return '[unserializable]';
  }
}

export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}