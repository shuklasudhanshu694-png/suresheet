import type { PivotConfig } from '@core/types';

export const DEFAULT_PIVOT_CONFIG: PivotConfig = {
  rowKeys: [],
  colKeys: [],
  values: [],
};

export const PIVOT_TOOL = {
  id: 'pivot',
  label: 'Pivot Summary',
  description: 'Auto summary — totals by dimension, by month, by category.',
  icon: '📊',
} as const;