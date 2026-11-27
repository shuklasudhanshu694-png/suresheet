import type { FormattingConfig } from '@core/types';

export const DEFAULT_FORMATTING_CONFIG: FormattingConfig = { rules: [] };

export const FORMATTING_TOOL = {
  id: 'formatting',
  label: 'Conditional Formatting',
  description: 'Auto red/green/amber for profit, status, dates, and duplicates.',
  icon: '🎨',
} as const;

export type FormattingPalette = 'red_green' | 'color_blind_safe' | 'monochrome';
export type FormattingDirection = 'high_good' | 'high_bad' | 'none';