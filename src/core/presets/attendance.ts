import type { Preset } from './presetRegistry';

export const attendance: Preset = {
  id: 'attendance',
  label: 'Attendance',
  description: 'People, dates, present/absent statuses.',
  requiredRoles: ['person.name', 'time.date', 'status.attendance'],
  optionalRoles: ['org.class', 'org.branch', 'metric.attendance'],
  defaultToolConfigs: {},
  chartRecommendations: [
    { title: 'Attendance by date', kind: 'line', dimensionRole: 'time.date', measureRole: 'metric.attendance' },
    { title: 'Attendance by person', kind: 'bar', dimensionRole: 'person.name', measureRole: 'metric.attendance' },
  ],
};