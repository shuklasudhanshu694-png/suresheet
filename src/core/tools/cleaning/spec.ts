import type { CleaningConfig } from '@core/types';

export const DEFAULT_CLEANING_CONFIG: CleaningConfig = {
  trimText: [],
  caseFold: [],
  coerceNumbers: [],
  parseDates: {},
  dedupe: [],
};

export const CLEANING_TOOL = {
  id: 'cleaning',
  label: 'Data Cleaning',
  description: 'Trim whitespace, convert text numbers, parse dates, remove duplicates.',
  icon: '🧹',
} as const;