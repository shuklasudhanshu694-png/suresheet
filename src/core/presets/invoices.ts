import type { Preset } from './presetRegistry';

export const invoices: Preset = {
  id: 'invoices',
  label: 'Invoices',
  description: 'Invoice numbers, customers, due dates, taxes.',
  requiredRoles: ['id', 'time.date', 'metric.amount'],
  optionalRoles: ['person.name', 'status.payment', 'metric.tax'],
  defaultToolConfigs: {},
  chartRecommendations: [
    { title: 'Invoices over time', kind: 'line', dimensionRole: 'time.date', measureRole: 'metric.amount' },
    { title: 'Payment status', kind: 'donut', dimensionRole: 'status.payment', measureRole: 'metric.amount' },
  ],
};