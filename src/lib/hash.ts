/**
 * Cryptographic hashing utilities (Web Crypto).
 * Used for: file content hash (dedupe warning), schema fingerprint, audit integrity.
 * Runs identically in the main thread and in Web Workers.
 */

const HEX_BYTES = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'));

function bufferToHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    out += b === undefined ? '00' : HEX_BYTES[b] ?? '00';
  }
  return out;
}

export async function sha256(data: BufferSource): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', data);
  return bufferToHex(digest);
}

export async function sha256FromString(input: string): Promise<string> {
  const encoder = new TextEncoder();
  return sha256(encoder.encode(input));
}

export async function sha256FromFile(file: Blob): Promise<string> {
  const buffer = await file.arrayBuffer();
  return sha256(buffer);
}

/**
 * Stable JSON serializer — key order does not affect the hash.
 */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map((v) => stableStringify(v)).join(',') + ']';
  }
  const entries = Object.keys(value as Record<string, unknown>)
    .sort()
    .map((k) => JSON.stringify(k) + ':' + stableStringify((value as Record<string, unknown>)[k]));
  return '{' + entries.join(',') + '}';
}

export async function fingerprintOf(value: unknown): Promise<string> {
  return sha256FromString(stableStringify(value));
}

/**
 * Non-cryptographic fast hash — for UI keys and change detection, not security.
 * (FNV-1a 32-bit.)
 */
export function fastHash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}