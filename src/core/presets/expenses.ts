import type { Preset } from './presetRegistry';

export const expenses: Preset = {
  id: 'expenses',
  label: 'Expenses',
  description: 'Dates, categories, vendors, amounts.',
  requiredRoles: ['time.date', 'metric.amount'],
  optionalRoles: ['product.category', 'person.name', 'status.payment'],
  defaultToolConfigs: {},
  chartRecommendations: [
    { title: 'Expenses by category', kind: 'bar', dimensionRole: 'product.category', measureRole: 'metric.amount' },
    { title: 'Expenses over time', kind: 'line', dimensionRole: 'time.date', measureRole: 'metric.amount' },
    { title: 'Payment status split', kind: 'donut', dimensionRole: 'status.payment', measureRole: 'metric.amount' },
  ],
};