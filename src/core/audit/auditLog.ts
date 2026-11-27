import type { AuditEntry, AuditStep, AuditSummary, LogInput } from '@core/types';

export type { LogInput };

/**
 * Ephemeral audit log — in-memory only.
 * Every transformation writes here. Exports embed it as a sheet.
 */

const entries: AuditEntry[] = [];

export function logAudit(input: LogInput): AuditEntry {
  const entry: AuditEntry = {
    id: generateId(),
    step: input.step,
    rule: input.rule,
    columnId: input.columnId,
    rowIndex: input.rowIndex,
    before: input.before,
    after: input.after,
    reason: input.reason,
    userChoice: input.userChoice,
    timestamp: new Date().toISOString(),
  };
  entries.push(entry);
  return entry;
}

export function logAuditBatch(inputs: ReadonlyArray<LogInput>): ReadonlyArray<AuditEntry> {
  return inputs.map(logAudit);
}

export function getAuditLog(): ReadonlyArray<AuditEntry> {
  return entries.slice();
}

export function filterAudit(filter: {
  step?: AuditStep;
  columnId?: string;
  rulePrefix?: string;
}): ReadonlyArray<AuditEntry> {
  return entries.filter((e) => {
    if (filter.step && e.step !== filter.step) return false;
    if (filter.columnId && e.columnId !== filter.columnId) return false;
    if (filter.rulePrefix && !e.rule.startsWith(filter.rulePrefix)) return false;
    return true;
  });
}

export function summarizeAudit(): AuditSummary {
  const byStep = {} as Record<AuditStep, number>;
  for (const step of [
    'parse',
    'structure',
    'profile',
    'role_confirm',
    'issue_resolve',
    'clean',
    'formulas',
    'pivot',
    'format',
    'chart',
    'automation',
    'export',
  ] as AuditStep[]) {
    byStep[step] = 0;
  }
  for (const entry of entries) byStep[entry.step]++;

  const startTime = entries[0]?.timestamp ?? new Date().toISOString();
  const endTime = entries[entries.length - 1]?.timestamp ?? startTime;

  return {
    totalEntries: entries.length,
    byStep,
    startTime,
    endTime,
  };
}

export function clearAudit(): void {
  entries.length = 0;
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `audit-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}