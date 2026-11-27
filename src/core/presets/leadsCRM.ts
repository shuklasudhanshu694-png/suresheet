import type { Preset } from './presetRegistry';

export const leadsCRM: Preset = {
  id: 'leadsCRM',
  label: 'Leads / CRM',
  description: 'Contacts, sources, statuses, deal value.',
  requiredRoles: ['person.name'],
  optionalRoles: ['person.email', 'person.phone', 'status.order', 'metric.amount', 'person.address'],
  defaultToolConfigs: {},
  chartRecommendations: [
    { title: 'Deals by status', kind: 'bar', dimensionRole: 'status.order', measureRole: 'metric.amount' },
    { title: 'Pipeline value by owner', kind: 'bar', dimensionRole: 'person.name', measureRole: 'metric.amount' },
  ],
};