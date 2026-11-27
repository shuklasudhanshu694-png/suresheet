import type { Preset } from './presetRegistry';

export const inventory: Preset = {
  id: 'inventory',
  label: 'Inventory',
  description: 'SKUs, stock levels, reorder points.',
  requiredRoles: ['product.name', 'metric.stock'],
  optionalRoles: ['product.code', 'product.category', 'metric.cost', 'metric.price'],
  defaultToolConfigs: {},
  chartRecommendations: [
    { title: 'Stock by category', kind: 'bar', dimensionRole: 'product.category', measureRole: 'metric.stock' },
    { title: 'Top products by stock', kind: 'bar', dimensionRole: 'product.name', measureRole: 'metric.stock' },
  ],
};