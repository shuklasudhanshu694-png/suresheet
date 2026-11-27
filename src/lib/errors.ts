/**
 * Error taxonomy — every user-facing error is an AppError with a stable code.
 * This keeps messages consistent across the UI and makes them testable.
 */

export const ERROR_CODE_VALUES = [
  // file intake
  'FILE_TOO_LARGE',
  'FILE_TYPE_UNSUPPORTED',
  'FILE_MACRO_BLOCKED',
  'FILE_PASSWORD_PROTECTED',
  'FILE_CORRUPT',
  'FILE_EMPTY',
  'FILE_DECOMPRESS_TOO_LARGE',
  // structure
  'SHEET_NOT_FOUND',
  'HEADER_ROW_NOT_FOUND',
  'TABLE_NOT_FOUND',
  'RANGE_OUT_OF_BOUNDS',
  // contract
  'CONTRACT_INVALID',
  'CONTRACT_MISSING_ROLE',
  'CONTRACT_DUPLICATE_ROLE',
  // issues
  'ISSUE_UNRESOLVED',
  'ISSUE_BLOCKING',
  // tools
  'TOOL_PREREQUISITE_MISSING',
  'TOOL_FAILED',
  // automation
  'RECIPE_SCHEMA_DRIFT',
  'RECIPE_NOT_FOUND',
  'RECIPE_VERSION_MISMATCH',
  // security
  'PII_EXPORT_BLOCKED',
  'FORMULA_INJECTION_BLOCKED',
  // generic
  'UNKNOWN',
  'WORKER_CRASH',
] as const;

export type ErrorCode = (typeof ERROR_CODE_VALUES)[number];

export function getErrorCode(err: unknown): ErrorCode | null {
  if (typeof err !== 'object' || err === null) return null;

  if ('code' in err && isErrorCode(err.code)) return err.code;
  if ('message' in err && typeof err.message === 'string') {
    const match = /^([A-Z_]+):/.exec(err.message);
    if (match?.[1] && isErrorCode(match[1])) return match[1];
  }
  return null;
}

function isErrorCode(value: unknown): value is ErrorCode {
  return typeof value === 'string' && errorCodes.has(value);
}

const errorCodes: ReadonlySet<string> = new Set(ERROR_CODE_VALUES);

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly userMessage: string;
  override readonly cause?: unknown;
  readonly context?: Readonly<Record<string, unknown>>;

  constructor(
    code: ErrorCode,
    userMessage: string,
    options?: { cause?: unknown; context?: Readonly<Record<string, unknown>> },
  ) {
    super(`${code}: ${userMessage}`);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage;
    this.cause = options?.cause;
    this.context = options?.context;
  }

  toJSON(): {
    code: ErrorCode;
    message: string;
    context?: Readonly<Record<string, unknown>>;
  } {
    return {
      code: this.code,
      message: this.userMessage,
      context: this.context,
    };
  }
}

/**
 * Canonical user messages, keyed by code.
 * UI reads this — do NOT inline error strings in components.
 */
export const ERROR_MESSAGES: Readonly<Record<ErrorCode, string>> = {
  FILE_TOO_LARGE: 'The file is too large. SheetSure accepts files up to 50 MB.',
  FILE_TYPE_UNSUPPORTED: 'Only .xlsx, .xls, and .csv files are supported.',
  FILE_MACRO_BLOCKED: 'Macro-enabled files (.xlsm) are not accepted. Save as .xlsx and try again.',
  FILE_PASSWORD_PROTECTED: 'This file is password-protected. Remove the password and try again.',
  FILE_CORRUPT: 'The file appears to be damaged or is not a valid Excel/CSV file.',
  FILE_EMPTY: 'The file contains no data.',
  FILE_DECOMPRESS_TOO_LARGE: 'This file expands to an unsafe size and cannot be processed.',
  SHEET_NOT_FOUND: 'That sheet could not be found in the file.',
  HEADER_ROW_NOT_FOUND: 'A header row could not be detected. Please choose one manually.',
  TABLE_NOT_FOUND: 'No data table was found on this sheet.',
  RANGE_OUT_OF_BOUNDS: 'The selected range is outside the sheet.',
  CONTRACT_INVALID: 'The column mapping is incomplete or invalid.',
  CONTRACT_MISSING_ROLE: 'At least one required column role is unassigned.',
  CONTRACT_DUPLICATE_ROLE: 'The same role is assigned to more than one column.',
  ISSUE_UNRESOLVED: 'Some issues are waiting for your decision before we can continue.',
  ISSUE_BLOCKING: 'A blocking issue must be resolved before continuing.',
  TOOL_PREREQUISITE_MISSING: 'This tool needs a column that has not been confirmed yet.',
  TOOL_FAILED: 'The tool could not complete. Please review the issues and try again.',
  RECIPE_SCHEMA_DRIFT:
    'The new file does not match the saved recipe. Please review and re-confirm.',
  RECIPE_NOT_FOUND: 'That recipe could not be found.',
  RECIPE_VERSION_MISMATCH: 'This recipe was saved by a newer version of SheetSure.',
  PII_EXPORT_BLOCKED: 'The file contains personal data. Confirm redaction or export to continue.',
  FORMULA_INJECTION_BLOCKED:
    'A cell value looks like a formula and would be neutralized on export.',
  UNKNOWN: 'Something went wrong. Your original file is unchanged.',
  WORKER_CRASH: 'The processing engine stopped unexpectedly. Your file was not modified.',
};

export function toAppError(err: unknown, code: ErrorCode = 'UNKNOWN'): AppError {
  if (err instanceof AppError) return err;
  if (err instanceof Error) {
    return new AppError(code, ERROR_MESSAGES[code], { cause: err });
  }
  return new AppError(code, ERROR_MESSAGES[code], { cause: err });
}
