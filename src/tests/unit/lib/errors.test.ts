import { describe, expect, it } from 'vitest';

import { AppError, ERROR_MESSAGES, getErrorCode, toAppError } from '@lib/errors';

describe('AppError', () => {
  it('constructs with a code and user message', () => {
    const err = new AppError('FILE_TOO_LARGE', ERROR_MESSAGES.FILE_TOO_LARGE);
    expect(err.code).toBe('FILE_TOO_LARGE');
    expect(err.name).toBe('AppError');
    expect(err.userMessage).toBe(ERROR_MESSAGES.FILE_TOO_LARGE);
    expect(err.message).toContain('FILE_TOO_LARGE');
  });

  it('serializes via toJSON', () => {
    const err = new AppError('UNKNOWN', 'Something broke', {
      context: { step: 'parse' },
    });
    expect(err.toJSON()).toEqual({
      code: 'UNKNOWN',
      message: 'Something broke',
      context: { step: 'parse' },
    });
  });

  it('preserves an AppError via toAppError', () => {
    const orig = new AppError('FILE_CORRUPT', 'Bad file');
    expect(toAppError(orig)).toBe(orig);
  });

  it('wraps a generic Error via toAppError', () => {
    const wrapped = toAppError(new Error('boom'), 'WORKER_CRASH');
    expect(wrapped).toBeInstanceOf(AppError);
    expect(wrapped.code).toBe('WORKER_CRASH');
    expect(wrapped.cause).toBeInstanceOf(Error);
  });

  it('wraps an unknown value via toAppError', () => {
    const wrapped = toAppError('string-error');
    expect(wrapped).toBeInstanceOf(AppError);
    expect(wrapped.code).toBe('UNKNOWN');
  });

  it('recovers error codes from serialized worker errors', () => {
    expect(
      getErrorCode(new Error('FILE_MACRO_BLOCKED: Macro-enabled files are not accepted.')),
    ).toBe('FILE_MACRO_BLOCKED');
    expect(getErrorCode({ code: 'FILE_CORRUPT' })).toBe('FILE_CORRUPT');
    expect(getErrorCode(new Error('unexpected error'))).toBeNull();
  });

  it('provides a non-empty message for every error code', () => {
    for (const [code, message] of Object.entries(ERROR_MESSAGES)) {
      expect(code).toMatch(/^[A-Z_]+$/);
      expect(message.length).toBeGreaterThan(0);
    }
  });
});
