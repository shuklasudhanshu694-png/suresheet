import type { FormulasConfig } from '@core/types';

export function normalizeFormulasConfig(config: FormulasConfig): FormulasConfig {
  return {
    calculatedColumns: config.calculatedColumns.map((c) => ({
      ...c,
      inputs: [...c.inputs],
    })),
    joins: config.joins.map((j) => ({ ...j })),
  };
}