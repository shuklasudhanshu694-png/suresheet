/**
 * In-memory ring-buffer logger. Never sends data anywhere.
 * Useful for the "Export diagnostics" button in Settings and for test debugging.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  readonly level: LogLevel;
  readonly message: string;
  readonly context?: unknown;
  readonly timestamp: number;
}

const MAX_ENTRIES = 500;
const buffer: LogEntry[] = [];

function push(level: LogLevel, message: string, context?: unknown): void {
  buffer.push({ level, message, context, timestamp: Date.now() });
  if (buffer.length > MAX_ENTRIES) {
    buffer.splice(0, buffer.length - MAX_ENTRIES);
  }
  if (import.meta.env.DEV) {
    const fn =
      level === 'debug'
        ? console.debug
        : level === 'info'
          ? console.info
          : level === 'warn'
            ? console.warn
            : console.error;
    fn(`[${level}] ${message}`, context ?? '');
  }
}

export const logger = {
  debug: (message: string, context?: unknown): void => push('debug', message, context),
  info: (message: string, context?: unknown): void => push('info', message, context),
  warn: (message: string, context?: unknown): void => push('warn', message, context),
  error: (message: string, context?: unknown): void => push('error', message, context),
  dump: (): ReadonlyArray<LogEntry> => buffer.slice(),
  clear: (): void => {
    buffer.length = 0;
  },
} as const;

export function exportLogAsJson(): string {
  return JSON.stringify(buffer, null, 2);
}