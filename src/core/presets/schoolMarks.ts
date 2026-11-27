import type { Preset } from './presetRegistry';

export const schoolMarks: Preset = {
  id: 'schoolMarks',
  label: 'School Marks',
  description: 'Students, subjects, marks, results.',
  requiredRoles: ['person.name', 'metric.marks'],
  optionalRoles: ['org.class', 'org.subject', 'status.result', 'org.school'],
  defaultToolConfigs: {
    cleaning: { trimText: [], caseFold: [], coerceNumbers: [], parseDates: {}, dedupe: [] },
    formulas: { calculatedColumns: [], joins: [] },
    pivot: { rowKeys: [], colKeys: [], values: [] },
  },
  chartRecommendations: [
    { title: 'Average marks by subject', kind: 'bar', dimensionRole: 'org.subject', measureRole: 'metric.marks' },
    { title: 'Result distribution', kind: 'histogram', dimensionRole: 'status.result', measureRole: 'metric.marks' },
  ],
};