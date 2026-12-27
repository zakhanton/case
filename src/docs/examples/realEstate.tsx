// Sample rental real estate data for the dashboard widget stories (KPI cards, charts, widgets).
// A fictional portfolio of 14 residential properties in the USA, some with ground-floor retail; names and figures are made up.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../../components/Badge';
import { Button, IconButton } from '../../components/Button';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import { PopupHeader } from '../../components/Header';
import { Item, ItemContent, ItemGroup, ItemGroupLabel, ItemMedia, ItemSeparator, ItemTitle } from '../../components/Item';
import { Skeleton } from '../../components/Skeleton';
import { Table, TableAction, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/Table';
import { Tooltip } from '../../components/Tooltip';
import { Chart, formatDollar, formatPercent, type ChartProps } from '../../components/Chart';
import { PeriodPicker, resolvePeriod, useWidgetDate, type PeriodPreset, type PeriodValue } from '../../components/PeriodPicker';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Monthly net operating income 2026, actual vs budget ($). */
export const noiMonthly = months.map((month, i) => ({
  month,
  actual: [1.38, 1.41, 1.36, 1.44, 1.47, 1.45, 1.5, 1.52, 1.49, 1.55, 1.53, 1.58][i] * 1e6,
  budget: [1.4, 1.4, 1.42, 1.42, 1.44, 1.44, 1.46, 1.46, 1.48, 1.48, 1.5, 1.5][i] * 1e6,
}));

/** Monthly occupancy 2026 (% of lettable area). */
export const occupancyMonthly = months.map((month, i) => ({
  month,
  occupancy: [92.1, 92.4, 92.2, 92.9, 93.3, 93.1, 93.6, 93.8, 94.0, 94.1, 94.4, 94.6][i],
}));

/** Quarterly gross rental income (GRI) and effective gross income (EGI) 2026 ($). */
export const griEgiQuarterly = [
  { quarter: 'Q1', gri: 5.32e6, egi: 4.98e6 },
  { quarter: 'Q2', gri: 5.38e6, egi: 5.06e6 },
  { quarter: 'Q3', gri: 5.44e6, egi: 5.15e6 },
  { quarter: 'Q4', gri: 5.51e6, egi: 5.24e6 },
];

/** Operating expenses 2026 by category, budget vs actual ($). */
export const opexByCategory = [
  { category: 'Maintenance', budget: 1.12e6, actual: 1.27e6 },
  { category: 'Utilities', budget: 0.86e6, actual: 0.81e6 },
  { category: 'Property tax', budget: 0.74e6, actual: 0.74e6 },
  { category: 'Insurance', budget: 0.38e6, actual: 0.41e6 },
  { category: 'Management', budget: 0.65e6, actual: 0.63e6 },
  { category: 'Cleaning', budget: 0.29e6, actual: 0.33e6 },
];

/** Lease expiry profile: annual rent expiring per quarter, by asset type ($). */
export const leaseExpiry = [
  { quarter: 'Q1 27', multifamily: 1.42e6, premium: 0.88e6, affordable: 0.61e6, retail: 0.22e6 },
  { quarter: 'Q2 27', multifamily: 2.24e6, premium: 1.35e6, affordable: 0.98e6, retail: 0.41e6 },
  { quarter: 'Q3 27', multifamily: 2.61e6, premium: 1.55e6, affordable: 1.14e6, retail: 0.35e6 },
  { quarter: 'Q4 27', multifamily: 1.31e6, premium: 0.79e6, affordable: 0.64e6, retail: 0.68e6 },
  { quarter: 'Q1 28', multifamily: 0.97e6, premium: 0.51e6, affordable: 0.49e6, retail: 0.52e6 },
  { quarter: 'Later', multifamily: 0.55e6, premium: 0.32e6, affordable: 0.34e6, retail: 0.72e6 },
];
/** Types of residential assets, and the retail on the ground floor of mixed-use ones. */
export const assetTypeSeries = [
  { key: 'multifamily', name: 'Multifamily' },
  { key: 'premium', name: 'Premium' },
  { key: 'affordable', name: 'Affordable' },
  { key: 'retail', name: 'Retail' },
];

/** Annual contracted rent by asset type ($). */
export const rentByAssetType = [
  { type: 'Multifamily', rent: 9.1e6 },
  { type: 'Premium', rent: 5.4e6 },
  { type: 'Affordable', rent: 4.2e6 },
  { type: 'Retail', rent: 2.9e6 },
];

/** Average rent per unit per month by property ($). */
export const rentPerUnit = [
  { property: 'Harbor Point Residences', rent: 3180 },
  { property: 'Riverside Lofts', rent: 2940 },
  { property: 'Station Square', rent: 2210 },
  { property: 'Westbrook Apartments', rent: 1860 },
  { property: 'Linden Terrace', rent: 1240 },
  { property: 'Maple Court', rent: 1090 },
];

/** Rent arrears by property and age ($). Ordinal buckets: the sequential ramp, light to dark. */
export const arrearsAgeing = [
  { property: 'Station Square', d30: 48e3, d60: 31e3, d90: 12e3, d90plus: 26e3 },
  { property: 'Westbrook Apartments', d30: 39e3, d60: 18e3, d90: 22e3, d90plus: 9e3 },
  { property: 'Linden Terrace', d30: 52e3, d60: 11e3, d90: 6e3, d90plus: 14e3 },
  { property: 'Riverside Lofts', d30: 34e3, d60: 9e3, d90: 0, d90plus: 0 },
  { property: 'Maple Court', d30: 21e3, d60: 7e3, d90: 4e3, d90plus: 3e3 },
  { property: 'Northgate Village', d30: 12e3, d60: 0, d90: 0, d90plus: 0 },
];
export const arrearsSeries = [
  { key: 'd30', name: '0 to 30 days', color: 'chart-sequential-1' as const },
  { key: 'd60', name: '31 to 60 days', color: 'chart-sequential-2' as const },
  { key: 'd90', name: '61 to 90 days', color: 'chart-sequential-3' as const },
  { key: 'd90plus', name: 'Over 90 days', color: 'chart-sequential-4' as const },
];

/** Short descriptions of the KPI formulas and variables, for the info tooltips. */
export const kpiInfo = {
  noi: 'Gross rental income minus vacancy, bad debt and non-recoverable operating expenses.',
  occupancy: 'Leased units divided by all units, at month end.',
  gri: 'Annual contracted rent before vacancy and other losses.',
  walt: 'Weighted average lease term: remaining lease months, weighted by annual rent.',
  collected: 'Rent received divided by rent invoiced in the month.',
  arrears: 'Rent invoiced and past its due date, not yet paid.',
  rentUnit: 'Contracted monthly rent divided by leased units.',
  opex: 'Operating expenses not recovered from tenants.',
  capRate: 'Net operating income divided by the latest market value of the portfolio.',
};

export const formatRent = (v: number) => `$${v.toLocaleString('en-US')}`;
export { formatDollar, formatPercent };

/** Ready-made chart props for the examples. */
export const sampleCharts = {
  noi: {
    type: 'line',
    data: noiMonthly,
    category: 'month',
    series: [
      { key: 'actual', name: 'Actual' },
      { key: 'budget', name: 'Budget', color: 'chart-comparison', dashed: true },
    ],
    format: formatDollar,
  },
  occupancy: {
    type: 'area',
    data: occupancyMonthly,
    category: 'month',
    series: [{ key: 'occupancy', name: 'Occupancy' }],
    format: formatPercent,
    reference: { value: 95, label: 'Target 95%' },
  },
  griEgi: {
    type: 'column',
    data: griEgiQuarterly,
    category: 'quarter',
    series: [
      { key: 'gri', name: 'GRI' },
      { key: 'egi', name: 'EGI' },
    ],
    format: formatDollar,
  },
  opex: {
    type: 'column',
    data: opexByCategory,
    category: 'category',
    series: [
      { key: 'budget', name: 'Budget', color: 'chart-comparison' },
      { key: 'actual', name: 'Actual' },
    ],
    format: formatDollar,
  },
  leaseExpiry: {
    type: 'stacked-column',
    data: leaseExpiry,
    category: 'quarter',
    series: assetTypeSeries,
    format: formatDollar,
  },
  rentPerUnit: {
    type: 'bar',
    data: rentPerUnit,
    category: 'property',
    series: [{ key: 'rent', name: 'Rent per unit' }],
    format: formatRent,
  },
  arrears: {
    type: 'stacked-bar',
    data: arrearsAgeing,
    category: 'property',
    series: arrearsSeries,
    format: formatDollar,
  },
  rentByType: {
    type: 'donut',
    data: rentByAssetType,
    category: 'type',
    series: [{ key: 'rent', name: 'Annual rent' }],
    format: formatDollar,
    totalLabel: 'Annual rent',
  },
} satisfies Record<string, ChartProps>;

/** The usual widget actions: ghost `s` icon buttons. */
export const widgetActions = (
  <>
    <IconButton icon="download" label="Download" variant="ghost" size="s" />
    <IconButton icon="full" label="Full Screen" variant="ghost" size="s" />
    <IconButton icon="meatballs-menu" label="More" variant="ghost" size="s" />
  </>
);

/** "Today" in the examples, so presets and calendars look the same whenever they are viewed. */
export const exampleToday = new Date(2026, 11, 15);

/** Toolbar row presets: the current month, quarter and year. Custom periods are ranges of months. */
export const periodPresets: PeriodPreset[] = [
  { id: 'month', label: 'Month', range: { start: new Date(2026, 11, 1), end: new Date(2026, 11, 1) } },
  { id: 'quarter', label: 'Quarter', range: { start: new Date(2026, 9, 1), end: new Date(2026, 11, 1) } },
  { id: 'year', label: 'Year', range: { start: new Date(2026, 0, 1), end: new Date(2026, 11, 1) } },
];

/** Dropdown presets: periods to date and rolling periods. Custom periods are ranges of days. */
export const periodToDatePresets: PeriodPreset[] = [
  { id: 'mtd', label: 'Month to date', range: { start: new Date(2026, 11, 1), end: exampleToday } },
  { id: 'qtd', label: 'Quarter to date', range: { start: new Date(2026, 9, 1), end: exampleToday } },
  { id: 'ytd', label: 'Year to date', range: { start: new Date(2026, 0, 1), end: exampleToday } },
  { id: 'l12m', label: 'Last 12 months', range: { start: new Date(2025, 11, 16), end: exampleToday } },
  { id: 'last-year', label: 'Last year', range: { start: new Date(2025, 0, 1), end: new Date(2025, 11, 31) } },
];

/**
 * Period picker for a toolbar row: Month, Quarter, Year and a custom range of months. A chart over a period keeps its
 * own period; the dashboard date doesn't change it.
 */
export function ToolbarPeriod({ defaultValue = 'year' }: { defaultValue?: PeriodValue }) {
  const [period, setPeriod] = useState<PeriodValue>(defaultValue);
  return <PeriodPicker presets={periodPresets} value={period} onChange={setPeriod} max={exampleToday} today={exampleToday} />;
}

/**
 * Period picker for a compact header (`align="end"`) or a narrow widget's toolbar row (`align="start"`): a dropdown with
 * periods to date, rolling periods and a custom range of days.
 */
export function HeaderPeriod({ defaultValue = 'ytd', align = 'end' }: { defaultValue?: PeriodValue; align?: 'start' | 'end' }) {
  const [period, setPeriod] = useState<PeriodValue>(defaultValue);
  return (
    <PeriodPicker
      variant="dropdown"
      align={align}
      unit="day"
      presets={periodToDatePresets}
      value={period}
      onChange={setPeriod}
      max={exampleToday}
      today={exampleToday}
    />
  );
}

/**
 * The latest day with complete data: date pickers default to it, never to today, whose data may not be updated yet.
 */
export const exampleYesterday = new Date(2026, 11, 14);

/** "As of" presets for widget and dashboard dates, newest first. Custom is one day, up to yesterday. */
export const asOfPresets: PeriodPreset[] = [
  { id: 'yesterday', label: 'Yesterday', range: { start: exampleYesterday, end: exampleYesterday } },
  { id: 'month-end', label: 'End of last month', range: { start: new Date(2026, 10, 30), end: new Date(2026, 10, 30) } },
  { id: 'quarter-end', label: 'End of last quarter', range: { start: new Date(2026, 8, 30), end: new Date(2026, 8, 30) } },
  { id: 'year-end', label: 'End of last year', range: { start: new Date(2025, 11, 31), end: new Date(2025, 11, 31) } },
];

/** A widget's date picker: "as of" presets or a custom day, up to yesterday. */
function WidgetDatePicker({
  value,
  onChange,
  changed,
  align,
}: {
  value: PeriodValue;
  onChange: (value: PeriodValue) => void;
  changed: boolean;
  align: 'start' | 'end';
}) {
  return (
    <PeriodPicker
      variant={changed ? 'dropdown' : 'icon'}
      selection="single"
      align={align}
      unit="day"
      label="Date"
      presets={asOfPresets}
      value={value}
      onChange={onChange}
      max={exampleYesterday}
      today={exampleToday}
    />
  );
}

/**
 * A widget's date for `WidgetHeader` `date`/`dateChanged`: a ghost calendar icon button in the actions while it shows
 * the dashboard date (`useWidgetDate`), a date button in the toolbar row once people pick another date for the widget,
 * to explore values on other dates. `align`: for a picker that stays in its place (a `KpiCard`, a table widget).
 * `day` is the date itself, for the widget's data.
 */
export function useAsOfDate(defaultValue: PeriodValue = 'yesterday', align?: 'start' | 'end') {
  const [date, setDate, changed] = useWidgetDate({ presets: asOfPresets, defaultValue });
  const picker = (
    <WidgetDatePicker value={date} onChange={setDate} changed={changed} align={align ?? (changed ? 'start' : 'end')} />
  );
  return { picker, changed, day: resolvePeriod(date, asOfPresets)?.end ?? exampleYesterday };
}

/**
 * A widget's date that stays in its place (top right corner of a `KpiCard`, compact header actions of a table
 * widget): a ghost icon button while it shows the dashboard date, a date button once it shows another date.
 */
export function AsOfDate({ defaultValue = 'yesterday', align = 'end' }: { defaultValue?: PeriodValue; align?: 'start' | 'end' }) {
  const [date, setDate, changed] = useWidgetDate({ presets: asOfPresets, defaultValue });
  return <WidgetDatePicker value={date} onChange={setDate} changed={changed} align={align} />;
}

/** Fiscal years for the statement table; custom is a range of months. */
export const fiscalYearPresets: PeriodPreset[] = [2026, 2025, 2024].map((y) => ({
  id: `fy${y}`,
  label: `Fiscal year ${y}`,
  range: { start: new Date(y, 0, 1), end: new Date(y, 11, 1) },
}));


/**
 * A chart in a widget frame with a compact header, or a toolbar row header when `toolbar` or `period` is set.
 * `date`: the widget's date (its default outside a dashboard); `period`: a chart over a period also gets its period
 * picker in the toolbar row (`segmented`, or `dropdown` for a narrow widget).
 */
export function ChartWidget({
  title,
  info,
  toolbar,
  date,
  period,
  chart,
  loading,
  className,
}: {
  title: string;
  info?: ReactNode;
  toolbar?: ReactNode;
  date?: PeriodValue;
  period?: 'segmented' | 'dropdown';
  chart: ChartProps;
  loading?: boolean;
  className?: string;
}) {
  const asOf = useAsOfDate(date);
  const periodPicker = period === 'segmented' ? <ToolbarPeriod /> : period === 'dropdown' ? <HeaderPeriod align="start" /> : null;
  return (
    <Widget className={className} aria-busy={loading || undefined}>
      <WidgetHeader
        title={title}
        info={info}
        actions={widgetActions}
        date={date !== undefined ? asOf.picker : undefined}
        dateChanged={asOf.changed}
        toolbar={
          periodPicker || toolbar ? (
            <>
              {periodPicker}
              {toolbar}
            </>
          ) : undefined
        }
      />
      <WidgetBody>
        <Chart {...chart} loading={loading} />
      </WidgetBody>
    </Widget>
  );
}

/** Heading of one draft option in the option stories: "Option A: Outline" and what sets it apart. */
export function OptionLabel({ option, name, children }: { option: string; name: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-xs">
      <div className="flex items-center gap-l">
        <span className="rounded-sm bg-primary px-m text-caps text-on-primary">Option {option}</span>
        <span className="text-h5 text-on-surface">{name}</span>
      </div>
      {children && <p className="text-body-s text-on-surface-muted">{children}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Budget vs actual statement: formulas (subtotals, ratios) and variables (input lines) in rows, nested up to 3 levels;
// column groups per period (Q1 to Q4, full year), each with Actual, Budget, Variance and Variance %.

type Unit = 'usd' | 'pct' | 'months' | 'usdUnit';
/** Values per period: Q1, Q2, Q3, Q4, full year. */
export type Periods = [number, number, number, number, number];

export interface StatementLine {
  id: string;
  name: string;
  /** Short description of the formula or variable. */
  info: string;
  /** Formulas are calculated from other lines (subtotals, ratios); variables are inputs. */
  kind: 'formula' | 'variable';
  /** Money inputs: full-year actual and budget, spread over the quarters. */
  actual?: number;
  budget?: number;
  /** Ratio inputs: values per period. */
  periods?: { actual: Periods; budget: Periods };
  unit?: Unit;
  /** Which direction is good news. Default `higher`; costs are negative, so higher (less negative) is good too. */
  goodWhen?: 'higher' | 'lower';
  children?: StatementLine[];
}

const M = 1e6;
export const statement: StatementLine[] = [
  {
    id: 'gri', name: 'Gross rental income', kind: 'formula',
    info: 'Contracted rent of all let units: the sum of the use types below.',
    children: [
      {
        id: 'multifamily', name: 'Multifamily', kind: 'formula', info: 'Contracted rent of multifamily units: the sum of the properties below.',
        children: [
          { id: 'westbrook', name: 'Westbrook Apartments', kind: 'variable', actual: 5.1 * M, budget: 5.05 * M, info: 'Contracted rent from the rent roll.' },
          { id: 'station', name: 'Station Square', kind: 'variable', actual: 4.02 * M, budget: 4.0 * M, info: 'Contracted rent from the rent roll.' },
        ],
      },
      { id: 'premium', name: 'Premium', kind: 'variable', actual: 5.41 * M, budget: 5.35 * M, info: 'Contracted rent of premium units.' },
      { id: 'affordable', name: 'Affordable', kind: 'variable', actual: 4.21 * M, budget: 4.15 * M, info: 'Contracted rent of affordable units.' },
      { id: 'retail', name: 'Retail', kind: 'variable', actual: 2.91 * M, budget: 2.85 * M, info: 'Contracted rent of ground-floor retail.' },
    ],
  },
  { id: 'vacancy', name: 'Vacancy loss', kind: 'variable', actual: -1.02 * M, budget: -1.18 * M, info: 'Market rent of vacant units for the time they were empty.' },
  { id: 'baddebt', name: 'Bad debt', kind: 'variable', actual: -0.2 * M, budget: -0.15 * M, info: 'Rent written off as not collectable.' },
  { id: 'egi', name: 'Effective gross income', kind: 'formula', info: 'Gross rental income minus vacancy loss and bad debt.' },
  {
    id: 'opex', name: 'Operating expenses', kind: 'formula',
    info: 'Operating expenses not recovered from tenants: the sum of the cost lines below.',
    children: opexByCategory.map((c) => ({
      id: `opex-${c.category}`, name: c.category, kind: 'variable' as const, actual: -c.actual, budget: -c.budget,
      info: `${c.category} costs from the general ledger, net of tenant recoveries.`,
    })),
  },
  { id: 'noi', name: 'Net operating income', kind: 'formula', info: 'Effective gross income minus operating expenses.' },
  {
    id: 'ratios', name: 'Key ratios', kind: 'formula', info: 'Ratios calculated from the lines above and the rent roll.',
    children: [
      { id: 'margin', name: 'NOI margin', kind: 'formula', unit: 'pct', info: 'Net operating income divided by effective gross income.' },
      { id: 'opexratio', name: 'Opex ratio', kind: 'formula', unit: 'pct', goodWhen: 'lower', info: 'Operating expenses divided by effective gross income.' },
      {
        id: 'occupancy', name: 'Occupancy', kind: 'variable', unit: 'pct', info: 'Leased units divided by all units, at period end.',
        periods: { actual: [93.3, 93.8, 94.2, 94.6, 94.6], budget: [94.5, 94.7, 94.8, 95.0, 95.0] },
      },
      {
        id: 'rentunit', name: 'Rent per unit', kind: 'formula', unit: 'usdUnit', info: 'Contracted monthly rent divided by leased units.',
        periods: { actual: [1812, 1824, 1838, 1842, 1842], budget: [1805, 1815, 1825, 1825, 1825] },
      },
      {
        id: 'walt', name: 'WALT', kind: 'formula', unit: 'months', info: 'Weighted average lease term: remaining lease months, weighted by annual rent.',
        periods: { actual: [7.4, 7.3, 7.1, 7.0, 7.0], budget: [7.5, 7.4, 7.4, 7.2, 7.2] },
      },
    ],
  },
];

/** Quarter shares of a full-year actual: a slight upward trend, varied per line. Budgets spread evenly. */
const actualShares = (id: string): number[] => {
  const seed = [...id].reduce((n, c) => n + c.charCodeAt(0), 0);
  const raw = [0.244, 0.248, 0.252, 0.256].map((b, q) => b + (((seed * (q + 3)) % 7) - 3) * 0.0015);
  const total = raw.reduce((a, b) => a + b, 0);
  return raw.map((r) => r / total);
};

/** Values of every line per period: inputs spread over quarters, formulas calculated from them. */
export function statementValues(statement: StatementLine[]) {
  const values = new Map<string, { actual: Periods; budget: Periods }>();
  const add = (a: Periods, b: Periods) => a.map((v, i) => v + b[i]) as Periods;
  const zero = (): Periods => [0, 0, 0, 0, 0];
  const visit = (line: StatementLine) => {
    line.children?.forEach(visit);
    if (line.periods) values.set(line.id, line.periods);
    else if (line.actual !== undefined && line.budget !== undefined) {
      const shares = actualShares(line.id);
      const a = line.actual;
      const b = line.budget;
      values.set(line.id, {
        actual: [...shares.map((sh) => a * sh), a] as Periods,
        budget: [b / 4, b / 4, b / 4, b / 4, b],
      });
    } else if (line.children && line.id !== 'ratios') {
      const sum = { actual: zero(), budget: zero() };
      for (const c of line.children) {
        const v = values.get(c.id)!;
        sum.actual = add(sum.actual, v.actual);
        sum.budget = add(sum.budget, v.budget);
      }
      values.set(line.id, sum);
    }
  };
  // Top-level order matters: EGI and NOI use the lines above them.
  for (const line of statement) {
    if (line.id === 'egi' || line.id === 'noi' || line.id === 'ratios') continue;
    visit(line);
  }
  const v = (id: string) => values.get(id)!;
  const combine = (f: (...xs: number[]) => number, ...ids: string[]) =>
    (['actual', 'budget'] as const).reduce(
      (out, k) => ({ ...out, [k]: [0, 1, 2, 3, 4].map((i) => f(...ids.map((id) => v(id)[k][i]))) as Periods }),
      {} as { actual: Periods; budget: Periods },
    );
  values.set('egi', combine((g, vac, bd) => g + vac + bd, 'gri', 'vacancy', 'baddebt'));
  values.set('noi', combine((e, o) => e + o, 'egi', 'opex'));
  values.set('margin', combine((n, e) => (n / e) * 100, 'noi', 'egi'));
  values.set('opexratio', combine((o, e) => (-o / e) * 100, 'opex', 'egi'));
  for (const r of statement.find((l) => l.id === 'ratios')!.children!) visit(r);
  return values;
}

/** A statement's lines with their values. */
export interface StatementData {
  lines: StatementLine[];
  values: ReturnType<typeof statementValues>;
  /** Money in thousands ($782K) instead of millions, for a selection too small for $0.00M. */
  thousands?: boolean;
}
const sampleStatement: StatementData = { lines: statement, values: statementValues(statement) };

export const statementPeriods = [
  { id: 'q1', name: 'Q1 2026' },
  { id: 'q2', name: 'Q2 2026' },
  { id: 'q3', name: 'Q3 2026' },
  { id: 'q4', name: 'Q4 2026' },
  { id: 'fy', name: 'Full year 2026' },
];
export const statementMeasures = [
  { id: 'actual', name: 'Actual' },
  { id: 'budget', name: 'Budget' },
  { id: 'variance', name: 'Variance' },
  { id: 'variancePct', name: 'Variance %' },
];

const minus = '−';
const sign = (v: number) => (v > 0.0005 ? '+' : v < -0.0005 ? minus : '');
const formatValue = (v: number, unit: Unit = 'usd', signed = false, thousands = false) => {
  const s = signed ? sign(v) : v < 0 ? minus : '';
  const a = Math.abs(v);
  if (unit === 'usd' && thousands) return `${s}$${Math.round(a / 1e3).toLocaleString('en-US')}K`;
  if (unit === 'usd') return `${s}$${(a / M).toFixed(2)}M`;
  if (unit === 'usdUnit') return `${s}$${Math.round(a).toLocaleString('en-US')}`;
  if (unit === 'months') return `${s}${a.toFixed(1)} mos`;
  return signed ? `${s}${a.toFixed(1)} pp` : `${a.toFixed(1)}%`;
};

/** Info on a statement line: short description on hover, "More Info" for the full one (info drawer, specified later). */
function LineInfo({ line }: { line: StatementLine }) {
  return (
    <Tooltip
      portal
      content={line.info}
      actions={
        <Button size="s" variant="primary" trailingIcon="expand-right">
          More Info
        </Button>
      }
    >
      <TableAction icon="info" label={`About ${line.name}`} />
    </Tooltip>
  );
}

function VarianceBadge({ line, actual, budget, thousands }: { line: StatementLine; actual: number; budget: number; thousands?: boolean }) {
  const diff = actual - budget;
  const flat = Math.abs(diff) < (line.unit ? 0.05 : 500);
  const good = line.goodWhen === 'lower' ? diff < 0 : diff > 0;
  const variant = flat ? 'secondary' : good ? 'success-muted' : 'danger-muted';
  return <Badge size="xs" variant={variant} label={formatValue(diff, line.unit, true, thousands)} />;
}

/** Column visibility: which periods and which measures show. */
export interface StatementColumns {
  periods: string[];
  measures: string[];
}
export const defaultStatementColumns: StatementColumns = {
  periods: statementPeriods.map((p) => p.id),
  measures: ['actual', 'budget', 'variance'],
};

/**
 * Budget vs actual statement as an unframed tree table with column groups, for a `flush` `WidgetBody`.
 * The first column is pinned; the table scrolls sideways under it. While `loading` the lines and columns stay and a
 * skeleton covers every value.
 */
export function StatementTable({
  columns = defaultStatementColumns,
  defaultOpen = ['gri', 'multifamily', 'ratios'],
  data = sampleStatement,
  loading = false,
}: {
  columns?: StatementColumns;
  defaultOpen?: string[];
  data?: StatementData;
  loading?: boolean;
}) {
  const [open, setOpen] = useState<Set<string>>(new Set(defaultOpen));
  const periods = statementPeriods.map((p, i) => ({ ...p, i })).filter((p) => columns.periods.includes(p.id));
  const measures = statementMeasures.filter((m) => columns.measures.includes(m.id));
  // Each period group after the first starts with a 1px `line` stroke, so the groups read apart. The first group
  // has none: the pinned column's stroke divides it.
  const groupStart = (g: number, j = 0) => (g > 0 && j === 0 ? 'border-l border-line' : undefined);

  const rows: ReactNode[] = [];
  const walk = (lines: StatementLine[], level: number) => {
    for (const line of lines) {
      const expanded = line.children ? open.has(line.id) : undefined;
      // Formula rows at the top level are subtotals: medium weight.
      const strong = level === 0 && line.kind === 'formula' ? 'font-medium' : undefined;
      const v = data.values.get(line.id);
      rows.push(
        <TableRow key={line.id}>
          <TableCell
            pinned
            level={level}
            expanded={expanded}
            onExpandedChange={(next) => {
              const set = new Set(open);
              if (next) set.add(line.id);
              else set.delete(line.id);
              setOpen(set);
            }}
            actions={<LineInfo line={line} />}
            className={clsx('whitespace-nowrap', strong)}
          >
            {line.name}
          </TableCell>
          {periods.flatMap((p, g) =>
            measures.map((m, j) => {
              const a = v?.actual[p.i];
              const b = v?.budget[p.i];
              let content: ReactNode = null;
              if (a !== undefined && b !== undefined) {
                if (m.id === 'actual') content = formatValue(a, line.unit, false, data.thousands);
                else if (m.id === 'budget') content = formatValue(b, line.unit, false, data.thousands);
                else if (m.id === 'variance') content = <VarianceBadge line={line} actual={a} budget={b} thousands={data.thousands} />;
                else if (!line.unit) {
                  const pct = ((a - b) / Math.abs(b)) * 100;
                  content = `${sign(pct)}${Math.abs(pct).toFixed(1)}%`;
                }
              }
              return (
                <TableCell
                  key={`${p.id}-${m.id}`}
                  align="right"
                  className={clsx('whitespace-nowrap tabular-nums', m.id === 'actual' && strong, groupStart(g, j))}
                >
                  {loading && content ? <Skeleton>{content}</Skeleton> : content}
                </TableCell>
              );
            }),
          )}
        </TableRow>,
      );
      if (line.children && expanded) walk(line.children, level + 1);
    }
  };
  walk(data.lines, 0);

  return (
    <Table framed={false}>
      <TableHeader>
        <TableRow>
          <TableHead pinned rowSpan={2}>
            Line item
          </TableHead>
          {periods.map((p, g) => (
            <TableHead key={p.id} colSpan={measures.length} align="center" className={groupStart(g)}>
              {p.name}
            </TableHead>
          ))}
        </TableRow>
        <TableRow>
          {periods.flatMap((p, g) =>
            measures.map((m, j) => (
              <TableHead key={`${p.id}-${m.id}`} align="right" className={groupStart(g, j)}>
                {m.name}
              </TableHead>
            )),
          )}
        </TableRow>
      </TableHeader>
      <TableBody>{rows}</TableBody>
    </Table>
  );
}

/** Columns popup: periods and measures to show, as checkbox items. */
function ColumnsMenu({ columns, onChange }: { columns: StatementColumns; onChange: (c: StatementColumns) => void }) {
  const [openMenu, setOpenMenu] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!openMenu) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpenMenu(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenMenu(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  const toggle = (key: keyof StatementColumns, id: string, on: boolean) => {
    const list = on ? [...columns[key], id] : columns[key].filter((x) => x !== id);
    // Keep at least one period and one measure.
    if (list.length) onChange({ ...columns, [key]: list });
  };
  const group = (title: string, key: keyof StatementColumns, items: { id: string; name: string }[]) => (
    <>
      <ItemGroupLabel>{title}</ItemGroupLabel>
      <ItemGroup variant="single" aria-label={title}>
        {items.map((it) => {
          const on = columns[key].includes(it.id);
          return (
            <Item key={it.id} as="label" selected={on}>
              <ItemMedia>
                <Checkbox checked={on} onChange={(e) => toggle(key, it.id, e.target.checked)} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{it.name}</ItemTitle>
              </ItemContent>
            </Item>
          );
        })}
      </ItemGroup>
    </>
  );

  return (
    <div ref={root} className="relative">
      <IconButton
        icon="table"
        label="Columns"
        variant="ghost"
        size="s"
        aria-haspopup="true"
        aria-expanded={openMenu}
        onClick={() => setOpenMenu((o) => !o)}
      />
      {openMenu && (
        <div className="absolute top-full right-0 z-20 mt-s">
          <Container variant="popup" size="s" header={<PopupHeader title="Columns" />}>
            {group('Periods', 'periods', statementPeriods)}
            <ItemSeparator />
            {group('Values', 'measures', statementMeasures)}
          </Container>
        </div>
      )}
    </div>
  );
}

/** Table widget: budget vs actual statement with a Columns action in the header to show and hide column groups and values. */
export function StatementWidget({
  className,
  toolbar,
  data,
  loading,
}: {
  className?: string;
  toolbar?: ReactNode;
  data?: StatementData;
  loading?: boolean;
}) {
  const [columns, setColumns] = useState(defaultStatementColumns);
  return (
    <Widget className={className} aria-busy={loading || undefined}>
      <WidgetHeader
        title="Budget vs Actual"
        info="Portfolio income statement for 2026: actual against budget per quarter and for the full year, with key ratios."
        actions={
          <>
            <AsOfDate align="end" />
            <ColumnsMenu columns={columns} onChange={setColumns} />
            <IconButton icon="full" label="Full Screen" variant="ghost" size="s" />
            <IconButton icon="meatballs-menu" label="More" variant="ghost" size="s" />
          </>
        }
        toolbar={toolbar}
      />
      <WidgetBody flush>
        <StatementTable columns={columns} data={data} loading={loading} />
      </WidgetBody>
    </Widget>
  );
}
