const DANGEROUS = ['=', '+', '-', '@', '\t', '\r'];

export function neutralizeCell(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  if (value.length === 0) return value;
  const first = value.charAt(0);
  if (DANGEROUS.includes(first)) {
    return `'${value}`;
  }
  return value;
}

export function neutralizeHeader(value: string): string {
  return neutralizeCell(value) as string;
}