/**
 * Renders a ChartSpecWithData to a PNG data URL using ECharts.
 * IMPORTANT: this file must only be imported in the main thread (browser).
 * The worker never imports this file.
 */

import type { ChartSpecWithData } from './spec';

let echartsPromise: Promise<typeof import('echarts')> | null = null;

async function loadECharts(): Promise<typeof import('echarts')> {
  if (!echartsPromise) {
    echartsPromise = import('echarts');
  }
  return echartsPromise;
}

export interface RenderOptions {
  readonly width?: number;
  readonly height?: number;
  readonly backgroundColor?: string;
}

export async function renderChartToDataURL(
  data: ChartSpecWithData,
  options: RenderOptions = {},
): Promise<string> {
  const width = options.width ?? 720;
  const height = options.height ?? 420;
  const backgroundColor = options.backgroundColor ?? '#ffffff';

  const echarts = await loadECharts();

  const el = document.createElement('div');
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;

  const chart = echarts.init(el, undefined, {
    renderer: 'canvas',
    width,
    height,
  });

  const option = buildEChartsOption(data);
  chart.setOption(option);

  // Give ECharts a tick to render
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });

  const dataURL = chart.getDataURL({
    type: 'png',
    pixelRatio: 2,
    backgroundColor,
  });

  chart.dispose();
  return dataURL;
}

function buildEChartsOption(data: ChartSpecWithData): Record<string, unknown> {
  const { spec, categories, series } = data;
  const palette =
    spec.palette === 'monochrome'
      ? ['#374151', '#6B7280', '#9CA3AF', '#D1D5DB']
      : spec.palette === 'color_blind_safe'
        ? ['#2563EB', '#EA580C', '#0891B2', '#7C3AED', '#65A30D', '#DB2777']
        : ['#2563EB', '#16A34A', '#CA8A04', '#DC2626', '#7C3AED', '#0891B2'];

  const titleOpt = {
    text: spec.title,
    left: 'center',
    top: 8,
    textStyle: { fontSize: 14, fontWeight: 'bold' as const, color: '#0F172A' },
  };

  const gridOpt = { left: 60, right: 30, top: 60, bottom: 60 };

  switch (spec.kind) {
    case 'pie':
    case 'donut': {
      const pieData = categories.map((c, i) => ({
        name: c,
        value: series[0]?.data[i] ?? 0,
      }));
      return {
        title: titleOpt,
        tooltip: { trigger: 'item' },
        legend: { bottom: 8, type: 'scroll' },
        color: palette,
        series: [
          {
            type: 'pie',
            radius: spec.kind === 'donut' ? ['40%', '70%'] : '70%',
            center: ['50%', '55%'],
            data: pieData,
            label: { fontSize: 11 },
          },
        ],
      };
    }
    case 'line':
    case 'area': {
      return {
        title: titleOpt,
        tooltip: { trigger: 'axis' },
        grid: gridOpt,
        xAxis: { type: 'category', data: categories, axisLabel: { fontSize: 10 } },
        yAxis: { type: 'value', axisLabel: { fontSize: 10 } },
        color: palette,
        series: series.map((s) => ({
          name: s.name,
          type: 'line',
          smooth: true,
          areaStyle: spec.kind === 'area' ? { opacity: 0.2 } : undefined,
          data: s.data,
        })),
      };
    }
    case 'bar':
    case 'column':
    case 'stacked_bar':
    case 'stacked_column':
    default: {
      return {
        title: titleOpt,
        tooltip: { trigger: 'axis' },
        grid: gridOpt,
        xAxis: {
          type: 'category',
          data: categories,
          axisLabel: { fontSize: 10, rotate: categories.length > 10 ? 30 : 0 },
        },
        yAxis: { type: 'value', axisLabel: { fontSize: 10 } },
        color: palette,
        series: series.map((s) => ({
          name: s.name,
          type: 'bar',
          stack: spec.kind.startsWith('stacked') ? 'total' : undefined,
          data: s.data,
          barMaxWidth: 40,
        })),
      };
    }
  }
}