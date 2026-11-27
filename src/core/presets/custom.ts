import type { Preset } from './presetRegistry';

export const custom: Preset = {
  id: 'custom',
  label: 'Custom',
  description: 'Any tabular file — no assumptions.',
  requiredRoles: [],
  optionalRoles: ['id', 'person.name', 'time.date', 'metric.amount'],
  defaultToolConfigs: {},
  chartRecommendations: [],
};