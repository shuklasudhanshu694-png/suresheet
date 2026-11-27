import type { FormulasConfig } from '@core/types';

export const DEFAULT_FORMULAS_CONFIG: FormulasConfig = {
  calculatedColumns: [],
  joins: [],
};

export const FORMULAS_TOOL = {
  id: 'formulas',
  label: 'Advanced Formulas',
  description: 'Totals, ratios, differences, calculated columns.',
  icon: '🧮',
} as const;