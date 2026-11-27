import type ExcelJS from 'exceljs';

import { DASHBOARD_DEFAULTS, pixelsToColumns, pixelsToRows } from '@core/tools/charts/layout';

import { styleHeaderRow } from '../styling';

export interface DashboardChartImage {
  readonly specId: string;
  readonly title: string;
  readonly pngBuffer: ArrayBuffer;
}

export interface WriteDashboardInput {
  readonly images: ReadonlyArray<DashboardChartImage>;
}

export function writeDashboard(workbook: ExcelJS.Workbook, input: WriteDashboardInput): void {
  const ws = workbook.addWorksheet('Dashboard');

  const title = ws.addRow(['Dashboard']);
  title.font = { bold: true, size: 18, color: { argb: 'FF0F172A' } };
  ws.addRow([]);

  if (input.images.length === 0) {
    const note = ws.addRow(['No charts configured.']);
    note.font = { italic: true, color: { argb: 'FF64748B' } };
    return;
  }

  const { chartWidth, chartHeight } = DASHBOARD_DEFAULTS;
  const colsPerChart = pixelsToColumns(chartWidth);
  const rowsPerChart = pixelsToRows(chartHeight);
  const gapCols = 2;
  const gapRows = 3;

  for (let i = 1; i <= colsPerChart * 2 + gapCols; i++) {
    ws.getColumn(i).width = 9;
  }
  for (let r = 3; r < 3 + (rowsPerChart + gapRows) * Math.ceil(input.images.length / 2); r++) {
    ws.getRow(r).height = 15;
  }

  input.images.forEach((img, i) => {
    const col = (i % 2) * (colsPerChart + gapCols) + 1;
    const row = Math.floor(i / 2) * (rowsPerChart + gapRows) + 4;

    const label = ws.getCell(row, col);
    label.value = img.title;
    styleHeaderRow(ws.getRow(row));

    // ExcelJS expects Uint8Array / Node Buffer — NOT ArrayBuffer.
    const bytes = new Uint8Array(img.pngBuffer);

    const imageId = workbook.addImage({
      buffer: bytes as unknown as ExcelJS.Buffer,
      extension: 'png',
    });

    ws.addImage(imageId, {
      tl: { col: col - 1, row: row - 1 },
      ext: { width: chartWidth, height: chartHeight },
      editAs: 'oneCell',
    });
  });

  ws.addRow([]);
  ws.addRow(['Charts rendered locally. No uploads.']);
}