export const APP = {
  name: 'SheetSure',
  tagline: 'Upload. Confirm. Download.',
  version: __APP_VERSION__,
  buildTime: __BUILD_TIME__,
  repositoryUrl: 'https://github.com/sheetsure/sheetsure',
  privacyUrl: '/privacy.html',
  securityUrl: '/security.html',
} as const;

export const LIMITS = {
  fileSizeBytes: 50 * 1024 * 1024,
  fileSizeWarnBytes: 10 * 1024 * 1024,
  sheetCount: 20,
  rowCount: 500_000,
  rowCountWarn: 100_000,
  columnCount: 500,
  cellLength: 32_767,
  cardinalityWarn: 200,
  cardinalityPieBlock: 20,
  recipeCount: 200,
  auditEntriesInMemory: 100_000,
} as const;

export const SUPPORTED_EXTENSIONS = ['.xlsx', '.xls', '.csv'] as const;
export const REJECTED_EXTENSIONS = ['.xlsm', '.xlsb', '.ods'] as const;

export const FEATURES = {
  recipes: true,
  hindi: true,
  colorBlindMode: true,
  piiWarnings: true,
  heavyMode: false,
  darkMode: true,
} as const;

export function isFeatureEnabled(flag: keyof typeof FEATURES): boolean {
  return FEATURES[flag];
}

export const WIZARD_STEPS = [
  { id: 'onboarding', label: 'Start', path: '/start' },
  { id: 'upload', label: 'Upload', path: '/upload' },
  { id: 'structure', label: 'Structure', path: '/structure' },
  { id: 'columns', label: 'Columns', path: '/columns' },
  { id: 'issues', label: 'Issues', path: '/issues' },
  { id: 'tools', label: 'Tools', path: '/tools' },
  { id: 'preview', label: 'Preview', path: '/preview' },
  { id: 'export', label: 'Export', path: '/export' },
] as const;

export type WizardStepId = (typeof WIZARD_STEPS)[number]['id'];
