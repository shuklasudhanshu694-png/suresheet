/**
 * Dashboard grid layout. Pure data — the writer renders the images into ExcelJS
 * using the positions computed here.
 */

export interface DashboardSlot {
  readonly row: number;
  readonly col: number;
  readonly width: number;
  readonly height: number;
}

export interface DashboardLayout {
  readonly slots: ReadonlyArray<DashboardSlot>;
  readonly chartWidth: number;
  readonly chartHeight: number;
}

export const DASHBOARD_DEFAULTS = {
  chartWidth: 720,
  chartHeight: 420,
  padding: 20,
} as const;

export function computeLayout(chartCount: number): DashboardLayout {
  const slots: DashboardSlot[] = [];
  const { chartWidth, chartHeight } = DASHBOARD_DEFAULTS;

  // Excel column width: 64px ≈ 8 chars ≈ 1 column unit. We place charts in whole columns.
  // Column width default is ~64px at 100% zoom.
  const colsPerChart = Math.ceil(chartWidth / 64);
  const rowsPerChart = Math.ceil(chartHeight / 20);

  for (let i = 0; i < chartCount; i++) {
    const col = 1 + (i % 2) * (colsPerChart + 1);
    const row = 1 + Math.floor(i / 2) * (rowsPerChart + 2);
    slots.push({ row, col, width: chartWidth, height: chartHeight });
  }

  return { slots, chartWidth, chartHeight };
}

export function pixelsToColumns(px: number): number {
  return Math.ceil(px / 64);
}

export function pixelsToRows(px: number): number {
  return Math.ceil(px / 20);
}

export { DASHBOARD_DEFAULTS as DEFAULTS };