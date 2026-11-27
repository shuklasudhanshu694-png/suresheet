/**
 * Detects password-protected Excel files by inspecting the leading bytes.
 * An encrypted OOXML file (.xlsx/.xlsm) is wrapped in a CFB (Compound File Binary)
 * container with signature D0 CF 11 E0 A1 B1 1A E1.
 * A plain .xlsx always starts with the ZIP signature 50 4B 03 04.
 */

const CFB_SIGNATURE: ReadonlyArray<number> = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const ZIP_SIGNATURE: ReadonlyArray<number> = [0x50, 0x4b, 0x03, 0x04];

export interface ProtectionCheck {
  readonly isProtected: boolean;
  readonly reason: string | null;
}

function matches(bytes: Uint8Array, sig: ReadonlyArray<number>): boolean {
  if (bytes.length < sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  return true;
}

export function detectProtection(
  bytes: Uint8Array,
  fileType: 'xlsx' | 'xls' | 'csv',
): ProtectionCheck {
  if (fileType === 'csv') {
    return { isProtected: false, reason: null };
  }

  if (matches(bytes, CFB_SIGNATURE)) {
    if (fileType === 'xlsx') {
      return {
        isProtected: true,
        reason: 'The file is an encrypted .xlsx (password-protected).',
      };
    }
    // .xls may be plain or encrypted; deeper inspection is not available in CE SheetJS.
    // Return unprotected and let the parser try — it will throw if encrypted.
    return { isProtected: false, reason: null };
  }

  if (fileType === 'xlsx' && !matches(bytes, ZIP_SIGNATURE)) {
    return {
      isProtected: false,
      reason: 'The file is not a valid .xlsx container.',
    };
  }

  return { isProtected: false, reason: null };
}