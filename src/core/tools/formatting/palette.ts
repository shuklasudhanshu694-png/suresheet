/**
 * ARGB color constants for cell styling.
 * Color-blind-safe palette uses blue/orange instead of green/red (deuteranopia-safe).
 */

export interface ColorSet {
  readonly goodFill: string;
  readonly goodText: string;
  readonly warnFill: string;
  readonly warnText: string;
  readonly badFill: string;
  readonly badText: string;
  readonly neutralFill: string;
  readonly neutralText: string;
}

export const PALETTES: Readonly<Record<'red_green' | 'color_blind_safe' | 'monochrome', ColorSet>> = {
  red_green: {
    goodFill: 'FFD1FAE5',
    goodText: 'FF065F46',
    warnFill: 'FFFEF3C7',
    warnText: 'FF92400E',
    badFill: 'FFFEE2E2',
    badText: 'FF991B1B',
    neutralFill: 'FFF1F5F9',
    neutralText: 'FF334155',
  },
  color_blind_safe: {
    goodFill: 'FFDBEAFE',
    goodText: 'FF1E3A8A',
    warnFill: 'FFFFEDD5',
    warnText: 'FF9A3412',
    badFill: 'FFFFE4E6',
    badText: 'FF881337',
    neutralFill: 'FFF1F5F9',
    neutralText: 'FF334155',
  },
  monochrome: {
    goodFill: 'FFE5E7EB',
    goodText: 'FF111827',
    warnFill: 'FFF3F4F6',
    warnText: 'FF374151',
    badFill: 'FF1F2937',
    badText: 'FFF9FAFB',
    neutralFill: 'FFFFFFFF',
    neutralText: 'FF374151',
  },
};

export function getPalette(name: 'red_green' | 'color_blind_safe' | 'monochrome'): ColorSet {
  return PALETTES[name] ?? PALETTES.red_green;
}