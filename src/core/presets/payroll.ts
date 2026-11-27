import type { Preset } from './presetRegistry';

export const payroll: Preset = {
  id: 'payroll',
  label: 'Payroll',
  description: 'Employees, salary, deductions.',
  requiredRoles: ['person.name', 'metric.salary'],
  optionalRoles: ['org.department', 'org.designation', 'metric.tax', 'metric.discount'],
  defaultToolConfigs: {
    cleaning: { trimText: [], caseFold: [], coerceNumbers: [], parseDates: {}, dedupe: [] },
    formulas: { calculatedColumns: [], joins: [] },
    pivot: { rowKeys: [], colKeys: [], values: [] },
  },
  chartRecommendations: [
    { title: 'Salary by department', kind: 'bar', dimensionRole: 'org.department', measureRole: 'metric.salary' },
  ],
};