import type { Preset } from './presetRegistry';

export const library: Preset = {
  id: 'library',
  label: 'Library',
  description: 'Books, members, issue dates, fines.',
  requiredRoles: ['product.name', 'time.date'],
  optionalRoles: ['person.name', 'id', 'metric.amount', 'time.date'],
  defaultToolConfigs: {},
  chartRecommendations: [
    { title: 'Loans per month', kind: 'line', dimensionRole: 'time.date', measureRole: 'id' },
  ],
};