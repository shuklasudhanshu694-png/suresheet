import type { CleaningConfig } from '@core/types';

/**
 * Sanitize a cleaning config for storage in a Recipe.
 * Removes empty entries, ensures deterministic order.
 */
export function normalizeCleaningConfig(config: CleaningConfig): CleaningConfig {
  return {
    trimText: [...config.trimText].sort(),
    caseFold: [...config.caseFold].sort(),
    coerceNumbers: [...config.coerceNumbers].sort(),
    parseDates: Object.fromEntries(Object.entries(config.parseDates).sort()),
    dedupe: config.dedupe.map((d) => ({ ...d, keyColumns: [...d.keyColumns].sort() })),
  };
}