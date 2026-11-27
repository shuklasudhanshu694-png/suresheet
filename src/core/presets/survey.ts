import type { Preset } from './presetRegistry';

export const survey: Preset = {
  id: 'survey',
  label: 'Survey',
  description: 'Respondents, questions, answers, scales.',
  requiredRoles: ['person.name'],
  optionalRoles: ['org.subject', 'metric.percentage', 'status.result'],
  defaultToolConfigs: {},
  chartRecommendations: [
    { title: 'Responses by question', kind: 'bar', dimensionRole: 'org.subject', measureRole: 'metric.percentage' },
    { title: 'Response distribution', kind: 'donut', dimensionRole: 'status.result', measureRole: 'metric.percentage' },
  ],
};