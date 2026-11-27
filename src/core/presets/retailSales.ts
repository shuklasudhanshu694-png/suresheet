import type { Preset } from './presetRegistry';

export const retailSales: Preset = {
  id: 'retailSales',
  label: 'Retail Sales',
  description: 'Sales, products, customers, revenue.',
  requiredRoles: ['time.date', 'metric.amount'],
  optionalRoles: ['person.name', 'product.name', 'metric.quantity', 'status.payment', 'org.branch'],
  defaultToolConfigs: {
    cleaning: { trimText: [], caseFold: [], coerceNumbers: [], parseDates: {}, dedupe: [] },
    formulas: { calculatedColumns: [], joins: [] },
    pivot: { rowKeys: [], colKeys: [], values: [], dateBin: 'month' },
  },
  chartRecommendations: [
    { title: 'Sales by product', kind: 'bar', dimensionRole: 'product.name', measureRole: 'metric.amount' },
    { title: 'Sales by month', kind: 'line', dimensionRole: 'time.date', measureRole: 'metric.amount' },
    { title: 'Top 5 categories', kind: 'pie', dimensionRole: 'product.category', measureRole: 'metric.amount' },
  ],
};