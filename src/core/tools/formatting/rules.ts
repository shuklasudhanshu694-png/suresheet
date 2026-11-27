import type { FormattingRule, TabularData } from '@core/types';

export interface CellStyle {
  readonly fillArgb: string;
  readonly textArgb: string;
  readonly bold?: boolean;
}

export type StyleMap = ReadonlyArray<Readonly<Record<number, CellStyle>>>;

import { getPalette } from './palette';

export interface EvaluateRulesInput {
  readonly table: TabularData;
  readonly rules: ReadonlyArray<FormattingRule>;
}

/**
 * Evaluate every formatting rule against every row.
 * Returns a style map keyed by (rowIndex → columnIndex → CellStyle).
 * Rules that reference missing columns are silently skipped.
 */
export function evaluateFormattingRules(input: EvaluateRulesInput): StyleMap {
  const { table, rules } = input;
  const styles: Array<Record<number, CellStyle>> = table.rows.map(() => ({}));

  for (const rule of rules) {
    const colIdx = table.sourceColumnIds.indexOf(rule.columnId);
    if (colIdx < 0) continue;
    const palette = getPalette(rule.palette);

    switch (rule.kind) {
      case 'threshold':
        applyThreshold(styles, table, colIdx, rule, palette);
        break;
      case 'status':
        applyStatus(styles, table, colIdx, rule, palette);
        break;
      case 'date':
        applyDate(styles, table, colIdx, rule, palette);
        break;
      case 'duplicate':
        applyDuplicate(styles, table, colIdx, palette);
        break;
    }
  }

  return styles;
}

function applyThreshold(
  styles: Array<Record<number, CellStyle>>,
  table: TabularData,
  colIdx: number,
  rule: FormattingRule,
  palette: ReturnType<typeof getPalette>,
): void {
  const warn = rule.thresholds.warn;
  const fail = rule.thresholds.fail;
  const highGood = rule.direction === 'high_good';
  const highBad = rule.direction === 'high_bad';

  table.rows.forEach((row, rowIdx) => {
    const value = row[colIdx];
    if (typeof value !== 'number' || !Number.isFinite(value)) return;

    let style: CellStyle | null = null;
    if (highGood) {
      if (fail !== undefined && value <= fail) style = { fillArgb: palette.badFill, textArgb: palette.badText, bold: true };
      else if (warn !== undefined && value <= warn) style = { fillArgb: palette.warnFill, textArgb: palette.warnText };
      else style = { fillArgb: palette.goodFill, textArgb: palette.goodText };
    } else if (highBad) {
      if (fail !== undefined && value >= fail) style = { fillArgb: palette.badFill, textArgb: palette.badText, bold: true };
      else if (warn !== undefined && value >= warn) style = { fillArgb: palette.warnFill, textArgb: palette.warnText };
      else style = { fillArgb: palette.goodFill, textArgb: palette.goodText };
    }
    if (style) {
      const rowStyles = styles[rowIdx];
      if (rowStyles) rowStyles[colIdx] = style;
    }
  });
}

function applyStatus(
  styles: Array<Record<number, CellStyle>>,
  table: TabularData,
  colIdx: number,
  _rule: FormattingRule,
  palette: ReturnType<typeof getPalette>,
): void {
  const goodSet = new Set(['paid', 'received', 'done', 'clear', 'cleared', 'settled', 'present', 'pass']);
  const warnSet = new Set(['pending', 'not paid', 'due', 'unpaid', 'awaiting', 'late']);
  const badSet = new Set(['cancelled', 'canceled', 'void', 'fail', 'absent', 'refund', 'returned', 'overdue']);

  table.rows.forEach((row, rowIdx) => {
    const cell = row[colIdx];
    if (typeof cell !== 'string') return;
    const v = cell.trim().toLowerCase();
    let style: CellStyle | null = null;
    if (goodSet.has(v)) style = { fillArgb: palette.goodFill, textArgb: palette.goodText };
    else if (warnSet.has(v)) style = { fillArgb: palette.warnFill, textArgb: palette.warnText };
    else if (badSet.has(v)) style = { fillArgb: palette.badFill, textArgb: palette.badText, bold: true };
    if (style) {
      const rowStyles = styles[rowIdx];
      if (rowStyles) rowStyles[colIdx] = style;
    }
  });
}

function applyDate(
  styles: Array<Record<number, CellStyle>>,
  table: TabularData,
  colIdx: number,
  rule: FormattingRule,
  palette: ReturnType<typeof getPalette>,
): void {
  const today = rule.thresholds.today ?? Date.now();
  const warnDays = rule.thresholds.warnDays ?? 7;
  const now = new Date(today);
  now.setUTCHours(0, 0, 0, 0);

  table.rows.forEach((row, rowIdx) => {
    const cell = row[colIdx];
    if (!(cell instanceof Date)) return;
    const diffDays = Math.round((cell.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    let style: CellStyle | null = null;
    if (diffDays < 0) style = { fillArgb: palette.badFill, textArgb: palette.badText, bold: true };
    else if (diffDays <= warnDays) style = { fillArgb: palette.warnFill, textArgb: palette.warnText };
    if (style) {
      const rowStyles = styles[rowIdx];
      if (rowStyles) rowStyles[colIdx] = style;
    }
  });
}

function applyDuplicate(
  styles: Array<Record<number, CellStyle>>,
  table: TabularData,
  colIdx: number,
  palette: ReturnType<typeof getPalette>,
): void {
  const counts = new Map<string, number[]>();
  table.rows.forEach((row, idx) => {
    const v = row[colIdx];
    if (v === null || v === undefined || v === '') return;
    const key = String(v).trim().toLowerCase();
    if (!counts.has(key)) counts.set(key, []);
    counts.get(key)?.push(idx);
  });
  for (const [, idxs] of counts) {
    if (idxs.length > 1) {
      for (const idx of idxs) {
        const rowStyles = styles[idx];
        if (rowStyles) rowStyles[colIdx] = { fillArgb: palette.warnFill, textArgb: palette.warnText };
      }
    }
  }
}

/**
 * Helper — auto-configure sensible default rules from the contract.
 */
export function autoFormattingConfig(
  table: TabularData,
  roles: Readonly<Record<string, string>>,
): ReadonlyArray<FormattingRule> {
  const rules: FormattingRule[] = [];
  for (const colId of table.sourceColumnIds) {
    const role = roles[colId];
    if (!role) continue;
    if (role === 'metric.profit') {
      rules.push({
        columnId: colId,
        kind: 'threshold',
        direction: 'high_good',
        thresholds: { warn: 0, fail: 0 },
        palette: 'red_green',
      });
    } else if (role === 'metric.amount' || role === 'metric.salary') {
      rules.push({
        columnId: colId,
        kind: 'threshold',
        direction: 'high_bad',
        thresholds: { warn: 10000, fail: 50000 },
        palette: 'color_blind_safe',
      });
    } else if (role === 'status.payment' || role === 'status.order' || role === 'status.result') {
      rules.push({
        columnId: colId,
        kind: 'status',
        direction: 'none',
        thresholds: {},
        palette: 'color_blind_safe',
      });
    } else if (role === 'metric.stock') {
      rules.push({
        columnId: colId,
        kind: 'threshold',
        direction: 'high_good',
        thresholds: { warn: 10, fail: 5 },
        palette: 'color_blind_safe',
      });
    } else if (role === 'person.dob' || role === 'time.date') {
      rules.push({
        columnId: colId,
        kind: 'date',
        direction: 'none',
        thresholds: { today: Date.now(), warnDays: 7 },
        palette: 'color_blind_safe',
      });
    }
  }
  return rules;
}