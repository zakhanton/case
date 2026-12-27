import { useLayoutEffect, useRef, useState, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import * as am5 from '@amcharts/amcharts5';
import * as am5xy from '@amcharts/amcharts5/xy';
import * as am5percent from '@amcharts/amcharts5/percent';
import { Skeleton } from '../Skeleton';

/** Chart forms. One value axis only: never two y-scales. */
export type ChartType = 'line' | 'area' | 'column' | 'stacked-column' | 'bar' | 'stacked-bar' | 'donut';
export const chartTypes: ChartType[] = ['line', 'area', 'column', 'stacked-column', 'bar', 'stacked-bar', 'donut'];

/**
 * Axis look. Draft options for Anton to choose from (only one will stay):
 * - `grid`: value axis labels and 1px `line` gridlines; values on hover.
 * - `minimal`: no value axis or gridlines; values printed on column caps and line ends.
 */
export type ChartLook = 'grid' | 'minimal';
export const chartLooks: ChartLook[] = ['grid', 'minimal'];

/** Series colors: the 8 categorical slots in fixed order, the sequential (ordinal) blue ramp, and `comparison` for budget, target or prior period. */
export type ChartColor =
  | 'chart-1'
  | 'chart-2'
  | 'chart-3'
  | 'chart-4'
  | 'chart-5'
  | 'chart-6'
  | 'chart-7'
  | 'chart-8'
  | 'chart-sequential-1'
  | 'chart-sequential-2'
  | 'chart-sequential-3'
  | 'chart-sequential-4'
  | 'chart-comparison';

export const categoricalColors: ChartColor[] = [
  'chart-1',
  'chart-2',
  'chart-3',
  'chart-4',
  'chart-5',
  'chart-6',
  'chart-7',
  'chart-8',
];
export const sequentialColors: ChartColor[] = [
  'chart-sequential-1',
  'chart-sequential-2',
  'chart-sequential-3',
  'chart-sequential-4',
];

// Literal class names, so Tailwind generates them: text-* is read back as the chart color, bg-* fills legend swatches.
const textClass: Record<ChartColor, string> = {
  'chart-1': 'text-chart-1',
  'chart-2': 'text-chart-2',
  'chart-3': 'text-chart-3',
  'chart-4': 'text-chart-4',
  'chart-5': 'text-chart-5',
  'chart-6': 'text-chart-6',
  'chart-7': 'text-chart-7',
  'chart-8': 'text-chart-8',
  'chart-sequential-1': 'text-chart-sequential-1',
  'chart-sequential-2': 'text-chart-sequential-2',
  'chart-sequential-3': 'text-chart-sequential-3',
  'chart-sequential-4': 'text-chart-sequential-4',
  'chart-comparison': 'text-chart-comparison',
};
const swatchClass: Record<ChartColor, string> = {
  'chart-1': 'bg-chart-1',
  'chart-2': 'bg-chart-2',
  'chart-3': 'bg-chart-3',
  'chart-4': 'bg-chart-4',
  'chart-5': 'bg-chart-5',
  'chart-6': 'bg-chart-6',
  'chart-7': 'bg-chart-7',
  'chart-8': 'bg-chart-8',
  'chart-sequential-1': 'bg-chart-sequential-1',
  'chart-sequential-2': 'bg-chart-sequential-2',
  'chart-sequential-3': 'bg-chart-sequential-3',
  'chart-sequential-4': 'bg-chart-sequential-4',
  'chart-comparison': 'bg-chart-comparison',
};
const dashClass: Record<ChartColor, string> = {
  'chart-1': 'border-chart-1',
  'chart-2': 'border-chart-2',
  'chart-3': 'border-chart-3',
  'chart-4': 'border-chart-4',
  'chart-5': 'border-chart-5',
  'chart-6': 'border-chart-6',
  'chart-7': 'border-chart-7',
  'chart-8': 'border-chart-8',
  'chart-sequential-1': 'border-chart-sequential-1',
  'chart-sequential-2': 'border-chart-sequential-2',
  'chart-sequential-3': 'border-chart-sequential-3',
  'chart-sequential-4': 'border-chart-sequential-4',
  'chart-comparison': 'border-chart-comparison',
};

/** Plot heights on the 4px primitive scale: `s` 192px, `m` 256px, `l` 320px. */
export type ChartSize = 's' | 'm' | 'l';
const heights: Record<ChartSize, string> = { s: 'h-48', m: 'h-64', l: 'h-80' };

export interface ChartSeries {
  /** Field of each data row that holds this series' values. */
  key: string;
  /** Legend and tooltip name, sentence case: "Actual", "Budget". */
  name: string;
  /** Defaults to the next categorical slot (`chart-1`, `chart-2`, ...), never cycled. */
  color?: ChartColor;
  /** Dashed line (line and area charts): for budget, forecast or prior period. */
  dashed?: boolean;
}

/** Color of a reference line: `muted` for a target or average, `warning` and `danger` for the thresholds of an alert. */
export type ChartReferenceTone = 'muted' | 'warning' | 'danger';

export interface ChartReference {
  /** Value of the dashed reference line (target, limit, average). */
  value: number;
  /** Its name and number, sentence case: "Target 95%". */
  label: string;
  /** Line color. Default `muted`. `warning` and `danger` only for an alert's thresholds, never for a target. */
  tone?: ChartReferenceTone;
}

export interface ChartProps extends HTMLAttributes<HTMLDivElement> {
  type: ChartType;
  /** One row per category (month, property, year). For `donut`: one row per slice. */
  data: Record<string, string | number>[];
  /** Field of each row with the category name. */
  category: string;
  /** Series to draw. For `donut`: one series; each row is a slice, colored in categorical order. */
  series: ChartSeries[];
  /** Formats values on the axis, labels and tooltips: "$4.8M", "94.2%". */
  format?: (value: number) => string;
  /** Axis look. Default `grid`. */
  look?: ChartLook;
  /** Plot height. Default `m`. */
  size?: ChartSize;
  /** Legend above the plot. Default: shown for two or more series (or slices), hidden for one. */
  legend?: boolean;
  /** Optional dashed reference line on the value axis, or several (the thresholds of an alert). */
  reference?: ChartReference | ChartReference[];
  /** Donut only: text under the total in the middle ("Total rent"). */
  totalLabel?: string;
  /** New values are loading: a skeleton in place of the plot (a circle for `donut`) and of each legend item. */
  loading?: boolean;
  /** Accessible summary of the chart (it is also drawn as an image). */
  'aria-label'?: string;
}

/** Default formatter: grouped digits. */
export const formatNumber = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 1 });
/** Dollars, compact: $4.8M, $312K. */
export const formatDollar = (v: number) =>
  '$' + v.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: Math.abs(v) >= 1e6 ? 2 : 1 });
/** Percent from a percent value (94.2 → 94.2%). */
export const formatPercent = (v: number) => `${v.toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;

/** Whether a line through these points (left to right, px) runs through a box. */
function crossesBox(points: { x: number; y: number }[], box: { left: number; right: number; top: number; bottom: number }) {
  return points.slice(1).some((to, i) => {
    const from = points[i];
    const left = Math.max(from.x, box.left);
    const right = Math.min(to.x, box.right);
    if (left > right) return false;
    // Height of the line at the two ends of the part that is over the box.
    const y = (x: number) => (to.x === from.x ? to.y : from.y + ((to.y - from.y) * (x - from.x)) / (to.x - from.x));
    return Math.min(y(left), y(right)) < box.bottom && Math.max(y(left), y(right)) > box.top;
  });
}

/** Reads token values off hidden probe elements, so the chart uses exactly what the CSS defines. */
function readTheme(host: HTMLElement) {
  const probe = (cls: string) => {
    const el = document.createElement('span');
    el.className = `absolute invisible ${cls}`;
    host.appendChild(el);
    const s = getComputedStyle(el);
    const out = {
      color: s.color,
      fontSize: parseFloat(s.fontSize),
      fontFamily: s.fontFamily,
      fontWeight: s.fontWeight,
      radius: parseFloat(s.borderTopLeftRadius),
      padding: parseFloat(s.paddingTop),
      height: parseFloat(s.height),
    };
    el.remove();
    return out;
  };
  const toColor = (css: string) => {
    const [r, g, b] = (css.match(/\d+(\.\d+)?/g) ?? ['0', '0', '0']).map(Number);
    return am5.color((r << 16) | (g << 8) | b);
  };
  const color = (cls: string) => toColor(probe(cls).color);
  const series = Object.fromEntries(
    (Object.keys(textClass) as ChartColor[]).map((c) => [c, color(textClass[c])]),
  ) as Record<ChartColor, am5.Color>;
  const bodyS = probe('text-body-s');
  const bodyM = probe('text-body-m');
  const h5 = probe('text-h5');
  return {
    series,
    text: color('text-on-surface'),
    muted: color('text-on-surface-muted'),
    line: color('text-line'),
    lineStrong: color('text-line-strong'),
    reference: { muted: color('text-on-surface-muted'), warning: color('text-warning'), danger: color('text-danger') },
    surface: color('text-surface'),
    tooltipBg: color('text-primary'),
    tooltipText: color('text-on-primary'),
    fontFamily: bodyS.fontFamily,
    fontS: bodyS.fontSize,
    fontM: bodyM.fontSize,
    fontTotal: h5.fontSize,
    weightTotal: h5.fontWeight,
    radiusTooltip: probe('rounded-lg').radius,
    radiusMark: probe('rounded-sm').radius,
    padS: probe('p-s').padding,
    padL: probe('p-l').padding,
    padXl: probe('p-xl').padding,
    padXxl: probe('p-xxl').padding,
    barMax: probe('h-height1-5').height,
  };
}
type Theme = ReturnType<typeof readTheme>;

// Mark specs (dataviz method): 2px lines, 1.5px dashed reference line (6 on, 4 off), 2px surface gap between fills.
const LINE = 2;
const DASH = [6, 4];
const REF_WIDTH = 1.5;
const GAP = 2;
const DOT = 4;
// Share of each category slot the marks may use (the rest is air between categories).
const CELL_START = 0.15;
const CELL_END = 0.85;

function makeTooltip(root: am5.Root, t: Theme, labelText: string, horizontal = false) {
  const tooltip = am5.Tooltip.new(root, {
    labelText,
    getFillFromSprite: false,
    getStrokeFromSprite: false,
    autoTextColor: false,
    pointerOrientation: horizontal ? 'horizontal' : 'vertical',
  });
  tooltip.get('background')?.setAll({ fill: t.tooltipBg, fillOpacity: 1, strokeOpacity: 0, cornerRadius: t.radiusTooltip } as am5.IPointedRectangleSettings);
  tooltip.label.setAll({
    fill: t.tooltipText,
    fontFamily: t.fontFamily,
    fontSize: t.fontS,
    paddingTop: t.padL,
    paddingBottom: t.padL,
    paddingLeft: t.padXl,
    paddingRight: t.padXl,
  });
  return tooltip;
}

const hex = (c: am5.Color) => c.toCSSHex();
const fmtKey = (key: string) => `__fmt_${key}`;

interface LegendItem {
  name: string;
  color: ChartColor;
  dashed?: boolean;
}

/** Builds the amCharts chart. Returns a toggle function for the legend. */
function build(
  root: am5.Root,
  t: Theme,
  props: Required<Pick<ChartProps, 'type' | 'data' | 'category' | 'series' | 'format' | 'look'>> &
    Pick<ChartProps, 'totalLabel'> & { references: ChartReference[] },
  colors: ChartColor[],
): (index: number, visible: boolean) => void {
  const { type, category, series, format, look, references, totalLabel } = props;
  const minimal = look === 'minimal';
  const font = { fontFamily: t.fontFamily, fontSize: t.fontS, fill: t.muted };

  // Preformatted values for labels and tooltips.
  const data = props.data.map((row) => {
    const out: Record<string, unknown> = { ...row };
    let total = 0;
    for (const s of series) {
      const v = Number(row[s.key] ?? 0);
      total += v;
      out[fmtKey(s.key)] = format(v);
    }
    out.__fmt_total = format(total);
    return out;
  });

  if (type === 'donut') {
    const chart = root.container.children.push(
      am5percent.PieChart.new(root, { innerRadius: am5.percent(72), radius: am5.percent(95) }),
    );
    const key = series[0].key;
    const slices = data.map((row, i) => ({ ...row, __color: t.series[colors[i]] }));
    const pie = chart.series.push(
      am5percent.PieSeries.new(root, {
        valueField: key,
        categoryField: category,
        fillField: '__color',
        alignLabels: false,
      }),
    );
    pie.labels.template.set('forceHidden', true);
    pie.ticks.template.set('forceHidden', true);
    pie.slices.template.setAll({
      stroke: t.surface,
      strokeWidth: GAP,
      cornerRadius: t.radiusMark,
      tooltipText: `[bold]{category}[/]\n{${fmtKey(key)}} ({valuePercentTotal.formatNumber('#.0')}%)`,
    });
    pie.slices.template.states.create('hover', { scale: 1 });
    pie.slices.template.set('toggleKey', 'none');
    pie.set('tooltip', makeTooltip(root, t, ''));
    pie.data.setAll(slices);
    const total = props.data.reduce((sum, r) => sum + Number(r[key] ?? 0), 0);
    chart.seriesContainer.children.push(
      am5.Label.new(root, {
        text: `[${hex(t.text)} fontSize:${t.fontTotal}px fontWeight:${t.weightTotal}]${format(total)}[/]${totalLabel ? `\n${totalLabel}` : ''}`,
        ...font,
        textAlign: 'center',
        centerX: am5.p50,
        centerY: am5.p50,
        populateText: false,
      }),
    );
    return (index, visible) => {
      const item = pie.dataItems[index];
      if (!item) return;
      if (visible) item.show();
      else item.hide();
    };
  }

  const horizontal = type === 'bar' || type === 'stacked-bar';
  const stacked = type === 'stacked-column' || type === 'stacked-bar';
  const columns = type !== 'line' && type !== 'area';

  const chart = root.container.children.push(
    am5xy.XYChart.new(root, {
      panX: false,
      panY: false,
      wheelX: 'none',
      wheelY: 'none',
      // Room for the end dot, the last axis label and printed values.
      paddingLeft: minimal && !columns ? t.padXl : 0,
      paddingRight: minimal && (!columns || horizontal) ? t.padXl * 6 : t.padXl * 2,
      paddingTop: minimal ? t.padXl * 2 : t.padXl,
      // Room under the axis labels for the amCharts logo (free license), so it never covers a label.
      paddingBottom: t.padXxl,
    }),
  );
  chart.zoomOutButton.set('forceHidden', true);

  // Category axis.
  const catRenderer = horizontal
    ? am5xy.AxisRendererY.new(root, { inversed: true, minGridDistance: 16, cellStartLocation: CELL_START, cellEndLocation: CELL_END })
    : am5xy.AxisRendererX.new(root, { minGridDistance: 32, cellStartLocation: CELL_START, cellEndLocation: CELL_END });
  catRenderer.labels.template.setAll({ ...font, paddingTop: horizontal ? 0 : t.padL, paddingRight: horizontal ? t.padL : 0 });
  catRenderer.grid.template.set('forceHidden', true);
  const catAxis = horizontal
    ? chart.yAxes.push(am5xy.CategoryAxis.new(root, { categoryField: category, renderer: catRenderer as am5xy.AxisRendererY }))
    : chart.xAxes.push(am5xy.CategoryAxis.new(root, { categoryField: category, renderer: catRenderer as am5xy.AxisRendererX }));
  catAxis.data.setAll(data);
  // Category labels never overlap: under columns each fits its slot and ends in an ellipsis; the tooltip has the full name.
  if (!horizontal) {
    catRenderer.labels.template.setAll({ oversizedBehavior: 'truncate', ellipsis: '…' });
    catAxis.onPrivate('cellWidth', (width) => catRenderer.labels.template.set('maxWidth', width));
  }
  // Lines start and end on the first and last category, not half a cell in.
  if (!columns) catAxis.setAll({ startLocation: 0.5, endLocation: 0.5 });

  // Value axis.
  const valRenderer = horizontal
    ? am5xy.AxisRendererX.new(root, { minGridDistance: 64 })
    : am5xy.AxisRendererY.new(root, { minGridDistance: 40 });
  valRenderer.grid.template.setAll({ stroke: t.line, strokeOpacity: 1, strokeWidth: 1 });
  valRenderer.labels.template.setAll({ ...font, paddingRight: horizontal ? 0 : t.padL, paddingTop: horizontal ? t.padL : 0 });
  valRenderer.labels.template.adapters.add('text', (text, target) => {
    const v = target.dataItem?.get('value' as never) as number | undefined;
    return v == null ? text : format(v);
  });
  if (minimal) {
    valRenderer.grid.template.set('forceHidden', true);
    valRenderer.labels.template.set('forceHidden', true);
  }
  const allValues = series.flatMap((x) => props.data.map((r) => Number(r[x.key] ?? 0)));
  const valAxis = horizontal
    ? chart.xAxes.push(am5xy.ValueAxis.new(root, { renderer: valRenderer as am5xy.AxisRendererX, min: 0, extraMax: minimal ? 0.12 : 0.05 }))
    : chart.yAxes.push(
        am5xy.ValueAxis.new(root, {
          renderer: valRenderer as am5xy.AxisRendererY,
          ...(columns ? { min: 0 } : {}),
          // Keep the reference lines inside the plot, also under a line or area that stays above them.
          ...(references.length
            ? {
                max: Math.max(...references.map((r) => r.value), ...allValues),
                ...(columns ? {} : { min: Math.min(...references.map((r) => r.value), ...allValues) }),
              }
            : {}),
          extraMax: minimal ? 0.08 : 0.05,
          extraMin: columns ? 0 : 0.05,
        }),
      );

  // Baseline for column charts: one 1px line-strong line at zero.
  if (columns) {
    const zero = valAxis.makeDataItem({ value: 0 });
    valAxis.createAxisRange(zero);
    zero.get('grid')?.setAll({ stroke: t.lineStrong, strokeOpacity: 1, strokeWidth: 1, visible: true, forceHidden: false });
    zero.get('label')?.set('forceHidden', true);
  }

  // Reference lines: dashed, secondary text color (or a threshold's status color), with their name and number at the
  // far end. The label is always in the text color. It takes the first of these places where nothing runs through it, no
  // data line, other reference line or label: above its line at the far end, above it at the near end, then under it at
  // the far and the near end.
  const labels = references.map((reference) => {
    // `above`: over the gridlines and the area wash, so a line on a gridline's value stays readable.
    const ref = valAxis.makeDataItem({ value: reference.value, above: true });
    valAxis.createAxisRange(ref);
    ref.get('grid')?.setAll({
      stroke: t.reference[reference.tone ?? 'muted'],
      strokeOpacity: 1,
      strokeWidth: REF_WIDTH,
      strokeDasharray: DASH,
      visible: true,
      forceHidden: false,
    });
    ref.get('label')?.set('forceHidden', true);
    const label = chart.plotContainer.children.push(
      am5.Label.new(root, {
        text: reference.label,
        ...font,
        ...(horizontal
          ? { centerX: am5.p0, y: 0, paddingLeft: t.padS }
          : {
              x: am5.p100,
              centerX: am5.p100,
              centerY: am5.p100,
              paddingBottom: t.padS,
              paddingTop: t.padS,
            }),
      }),
    );
    return { value: reference.value, label };
  });
  if (labels.length) {
    const byValue = [...labels].sort((a, b) => b.value - a.value);
    // Follow the lines as the axis settles or resizes.
    root.events.on('frameended', () => {
      const renderer = valAxis.get('renderer');
      const at = (value: number) => renderer.positionToCoordinate(valAxis.valueToPosition(value));
      if (horizontal) return byValue.forEach(({ value, label }) => label.set('x', at(value)));
      const width = chart.plotContainer.width();
      const height = chart.plotContainer.height();
      // The data lines in px. Columns are wide and start at the axis, so their labels only avoid each other.
      const lines = columns
        ? []
        : series.map((x) =>
            props.data.map((r, i) => ({
              x: catAxis.get('renderer').positionToCoordinate((catAxis as am5xy.CategoryAxis<am5xy.AxisRenderer>).indexToPosition(i, 0.5)),
              y: at(Number(r[x.key] ?? 0)),
            })),
          );
      const placed: { left: number; right: number; top: number; bottom: number }[] = [];
      byValue.forEach(({ value, label }) => {
        const line = at(value);
        const ends = columns ? [false] : [false, true];
        const box = ({ near, under }: { near: boolean; under: boolean }) => ({
          left: near ? 0 : width - label.width(),
          right: near ? label.width() : width,
          top: under ? line : line - label.height(),
          bottom: under ? line + label.height() : line,
        });
        const free = (place: { near: boolean; under: boolean }) => {
          const b = box(place);
          return (
            b.top >= 0 &&
            b.bottom <= height &&
            !placed.some((p) => p.left < b.right && p.right > b.left && p.top < b.bottom && p.bottom > b.top) &&
            !byValue.some((o) => o.value !== value && at(o.value) > b.top && at(o.value) < b.bottom) &&
            !lines.some((points) => crossesBox(points, b))
          );
        };
        const places = [false, true].flatMap((under) => ends.map((near) => ({ near, under })));
        const place = places.find(free) ?? { near: false, under: true };
        placed.push(box(place));
        label.setAll({
          y: line,
          x: place.near ? am5.p0 : am5.p100,
          centerX: place.near ? am5.p0 : am5.p100,
          centerY: place.under ? am5.p0 : am5.p100,
        });
      });
    });
  }

  const xySeries: am5xy.XYSeries[] = [];
  series.forEach((s, i) => {
    const color = t.series[colors[i]];
    const fields = horizontal
      ? { valueXField: s.key, categoryYField: category, xAxis: valAxis, yAxis: catAxis }
      : { valueYField: s.key, categoryXField: category, xAxis: catAxis, yAxis: valAxis };
    const last = i === series.length - 1;

    if (columns) {
      const col = chart.series.push(
        am5xy.ColumnSeries.new(root, {
          name: s.name,
          stacked,
          maskBullets: false,
          fill: color,
          stroke: color,
          ...(fields as Required<typeof fields>),
          xAxis: fields.xAxis as am5xy.Axis<am5xy.AxisRenderer>,
          yAxis: fields.yAxis as am5xy.Axis<am5xy.AxisRenderer>,
        } as am5xy.IColumnSeriesSettings),
      );
      const rounded = !stacked || last;
      col.columns.template.setAll({
        strokeOpacity: 1,
        stroke: t.surface,
        strokeWidth: GAP,
        ...(horizontal
          ? { height: am5.percent(100), maxHeight: t.barMax, cornerRadiusTR: rounded ? t.radiusMark : 0, cornerRadiusBR: rounded ? t.radiusMark : 0, cornerRadiusTL: 0, cornerRadiusBL: 0 }
          : { width: am5.percent(100), maxWidth: t.barMax, cornerRadiusTL: rounded ? t.radiusMark : 0, cornerRadiusTR: rounded ? t.radiusMark : 0, cornerRadiusBL: 0, cornerRadiusBR: 0 }),
        tooltipText: `[bold]{category${horizontal ? 'Y' : 'X'}}[/]\n${s.name}: {${fmtKey(s.key)}}`,
      });
      col.set('tooltip', makeTooltip(root, t, '', horizontal));
      // Clustered columns touch (2px surface gap) instead of floating apart in their slots.
      if (!stacked && series.length > 1) {
        const shift = (series.length - 1) / 2 - i;
        const offset = (target: am5.Graphics) => {
          const cell = catAxis.getCellWidthPosition() * (horizontal ? chart.plotContainer.height() : chart.plotContainer.width());
          const slot = (cell * (CELL_END - CELL_START)) / series.length;
          const mark = horizontal ? target.height() : target.width();
          return shift * Math.max(0, slot - mark);
        };
        if (horizontal) col.columns.template.adapters.add('dy', (_v, target) => -offset(target));
        else col.columns.template.adapters.add('dx', (_v, target) => offset(target));
      }
      // Minimal look: value on each cap (clustered) or the total on top of the stack.
      if (minimal && (!stacked || last)) {
        col.bullets.push(() =>
          am5.Bullet.new(root, {
            locationX: horizontal ? 1 : 0.5,
            locationY: horizontal ? 0.5 : 1,
            sprite: am5.Label.new(root, {
              text: `{${stacked ? '__fmt_total' : fmtKey(s.key)}}`,
              populateText: true,
              ...font,
              fill: t.text,
              ...(horizontal
                ? { centerY: am5.p50, centerX: am5.p0, paddingLeft: t.padS }
                : { centerX: am5.p50, centerY: am5.p100, paddingBottom: t.padS }),
            }),
          }),
        );
      }
      col.data.setAll(data);
      xySeries.push(col);
      return;
    }

    const line = chart.series.push(
      am5xy.LineSeries.new(root, {
        name: s.name,
        maskBullets: false,
        stroke: color,
        fill: color,
        ...(fields as Required<typeof fields>),
        xAxis: fields.xAxis as am5xy.Axis<am5xy.AxisRenderer>,
        yAxis: fields.yAxis as am5xy.Axis<am5xy.AxisRenderer>,
      } as am5xy.ILineSeriesSettings),
    );
    line.strokes.template.setAll({ strokeWidth: LINE, ...(s.dashed ? { strokeDasharray: DASH } : {}) });
    if (type === 'area' && !s.dashed) line.fills.template.setAll({ visible: true, fillOpacity: 0.1 });
    // End dot on the last point (with a surface ring); in the minimal look also its value.
    line.bullets.push((_root, _series, dataItem) => {
      if (dataItem !== line.dataItems[line.dataItems.length - 1] || s.dashed) return undefined;
      const dot = am5.Container.new(root, {});
      dot.children.push(am5.Circle.new(root, { radius: DOT, fill: color, stroke: t.surface, strokeWidth: GAP }));
      if (minimal)
        dot.children.push(
          am5.Label.new(root, {
            text: `{${fmtKey(s.key)}}`,
            populateText: true,
            ...font,
            fill: t.text,
            centerY: am5.p50,
            paddingLeft: t.padL,
          }),
        );
      return am5.Bullet.new(root, { sprite: dot });
    });
    // One tooltip for all lines, on the first series.
    if (i === 0) {
      const rows = series
        .map((s2, j) => `[${hex(t.series[colors[j]])}]●[/] ${s2.name}: {${fmtKey(s2.key)}}`)
        .join('\n');
      line.set('tooltip', makeTooltip(root, t, `[bold]{categoryX}[/]\n${rows}`, true));
    }
    line.data.setAll(data);
    xySeries.push(line);
  });

  if (!columns) {
    const cursor = chart.set('cursor', am5xy.XYCursor.new(root, { behavior: 'none', xAxis: catAxis }));
    cursor.lineY.set('forceHidden', true);
    cursor.lineX.setAll({ stroke: t.lineStrong, strokeOpacity: 1, strokeDasharray: [] });
  }

  return (index, visible) => {
    const s = xySeries[index];
    if (!s) return;
    if (visible) s.show();
    else s.hide();
  };
}

/**
 * Chart drawn with amCharts 5, themed from the design tokens: series colors from the `chart-*` tokens,
 * text styles, radius and spacing read from their Tailwind classes. Legend is HTML (design system text).
 */
export function Chart({
  type,
  data,
  category,
  series,
  format = formatNumber,
  look = 'grid',
  size = 'm',
  legend,
  reference,
  totalLabel,
  loading = false,
  className,
  ...rest
}: ChartProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<(index: number, visible: boolean) => void>(() => {});
  const [hidden, setHidden] = useState<Set<number>>(new Set());

  const donut = type === 'donut';
  const colors: ChartColor[] = donut
    ? data.map((_, i) => categoricalColors[i] ?? 'chart-comparison')
    : (() => {
        // Series without a color take the next categorical slot, skipping explicitly colored series.
        let next = 0;
        return series.map((s) => s.color ?? categoricalColors[next++] ?? 'chart-comparison');
      })();
  const items: LegendItem[] = donut
    ? data.map((row, i) => ({ name: String(row[category]), color: colors[i] }))
    : series.map((s, i) => ({ name: s.name, color: colors[i], dashed: s.dashed }));
  const showLegend = legend ?? items.length > 1;
  const references = reference ? (Array.isArray(reference) ? reference : [reference]) : [];

  const deps = JSON.stringify({ type, data, category, series, look, references, totalLabel });
  useLayoutEffect(() => {
    const el = plotRef.current;
    if (!el || loading) return;
    const root = am5.Root.new(el);
    const theme = readTheme(el);
    root.interfaceColors.set('grid', theme.line);
    root.interfaceColors.set('text', theme.muted);
    toggleRef.current = build(root, theme, { type, data, category, series, format, look, references, totalLabel }, colors);
    setHidden(new Set());
    return () => root.dispose();
    // `deps` stands for the data props; `format` is usually an inline function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deps, loading]);

  const toggle = (i: number) => {
    const next = new Set(hidden);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    toggleRef.current(i, !next.has(i));
    setHidden(next);
  };

  return (
    <div {...rest} role="figure" aria-busy={loading || undefined} className={clsx('flex min-w-0 flex-col gap-l', className)}>
      {showLegend && (
        <ul className={clsx('flex flex-wrap gap-x-xl gap-y-s', donut && 'order-last justify-center')}>
          {items.map((item, i) => (
            <li key={item.name}>
              <button
                type="button"
                aria-pressed={!hidden.has(i)}
                disabled={loading}
                onClick={() => toggle(i)}
                className={clsx(
                  // Block-level flex: an inline-flex button would sit on the baseline of its swatch, which differs for a dot and a dash.
                  'flex items-center gap-m rounded-sm text-body-s transition-opacity',
                  hidden.has(i) ? 'text-on-surface-disabled' : 'text-on-surface',
                )}
              >
                {item.dashed ? (
                  <span className={clsx('w-3 border-t-2 border-dashed', dashClass[item.color], hidden.has(i) && 'opacity-30')} />
                ) : (
                  <span className={clsx('size-2 rounded-full', swatchClass[item.color], hidden.has(i) && 'opacity-30')} />
                )}
                {loading ? <Skeleton>{item.name}</Skeleton> : item.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      {loading ? (
        <div className={clsx('flex w-full justify-center', heights[size])}>
          <Skeleton shape={donut ? 'circle' : 'block'} className={donut ? 'aspect-square h-full' : 'size-full'} />
        </div>
      ) : (
        <div ref={plotRef} className={clsx('relative w-full', heights[size])} />
      )}
    </div>
  );
}
