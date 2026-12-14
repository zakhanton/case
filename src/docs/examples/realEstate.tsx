// Sample rental real estate data for the dashboard widget stories (KPI cards, charts, widgets).
// A fictional mixed-use portfolio of 14 properties; names and figures are made up.
import type { ReactNode } from 'react';
import { IconButton } from '../../components/Button';
import { Chart, formatEuro, formatPercent, type ChartProps } from '../../components/Chart';
import { Widget, WidgetBody, WidgetHeader, type WidgetVariant } from '../../components/Widget';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Monthly net operating income 2026, actual vs budget (€). */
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

/** Quarterly gross rental income (GRI) and effective gross income (EGI) 2026 (€). */
export const griEgiQuarterly = [
  { quarter: 'Q1', gri: 5.32e6, egi: 4.98e6 },
  { quarter: 'Q2', gri: 5.38e6, egi: 5.06e6 },
  { quarter: 'Q3', gri: 5.44e6, egi: 5.15e6 },
  { quarter: 'Q4', gri: 5.51e6, egi: 5.24e6 },
];

/** Operating expenses 2026 by category, budget vs actual (€). */
export const opexByCategory = [
  { category: 'Maintenance', budget: 1.12e6, actual: 1.27e6 },
  { category: 'Utilities', budget: 0.86e6, actual: 0.81e6 },
  { category: 'Property tax', budget: 0.74e6, actual: 0.74e6 },
  { category: 'Insurance', budget: 0.38e6, actual: 0.41e6 },
  { category: 'Management', budget: 0.65e6, actual: 0.63e6 },
  { category: 'Cleaning', budget: 0.29e6, actual: 0.33e6 },
];

/** Lease expiry profile: annual rent expiring per year, by use type (€). Drives WALT. */
export const leaseExpiry = [
  { year: '2027', office: 1.42e6, retail: 0.88e6, residential: 0.61e6, logistics: 0.22e6 },
  { year: '2028', office: 1.96e6, retail: 0.72e6, residential: 0.58e6, logistics: 0.41e6 },
  { year: '2029', office: 1.31e6, retail: 1.15e6, residential: 0.64e6, logistics: 0.35e6 },
  { year: '2030', office: 2.24e6, retail: 0.94e6, residential: 0.55e6, logistics: 0.68e6 },
  { year: '2031', office: 0.97e6, retail: 0.61e6, residential: 0.49e6, logistics: 0.52e6 },
  { year: '2032+', office: 1.2e6, retail: 1.1e6, residential: 1.33e6, logistics: 0.72e6 },
];
export const useTypeSeries = [
  { key: 'office', name: 'Office' },
  { key: 'retail', name: 'Retail' },
  { key: 'residential', name: 'Residential' },
  { key: 'logistics', name: 'Logistics' },
];

/** Annual contracted rent by use type (€). */
export const rentByUseType = [
  { use: 'Office', rent: 9.1e6 },
  { use: 'Retail', rent: 5.4e6 },
  { use: 'Residential', rent: 4.2e6 },
  { use: 'Logistics', rent: 2.9e6 },
];

/** Average rent per sq m per month by property (€). */
export const rentPerSqm = [
  { property: 'Riverside Offices', rent: 24.6 },
  { property: 'Station Square', rent: 22.1 },
  { property: 'Westbrook Plaza', rent: 19.8 },
  { property: 'Maple Court Residences', rent: 15.4 },
  { property: 'Linden Retail Park', rent: 13.9 },
  { property: 'Northgate Logistics', rent: 6.2 },
];

/** Rent arrears by property and age (€). Ordinal buckets: the sequential ramp, light to dark. */
export const arrearsAgeing = [
  { property: 'Station Square', d30: 48e3, d60: 31e3, d90: 12e3, d90plus: 26e3 },
  { property: 'Westbrook Plaza', d30: 39e3, d60: 18e3, d90: 22e3, d90plus: 9e3 },
  { property: 'Linden Retail Park', d30: 52e3, d60: 11e3, d90: 6e3, d90plus: 14e3 },
  { property: 'Riverside Offices', d30: 34e3, d60: 9e3, d90: 0, d90plus: 0 },
  { property: 'Maple Court Residences', d30: 21e3, d60: 7e3, d90: 4e3, d90plus: 3e3 },
  { property: 'Northgate Logistics', d30: 12e3, d60: 0, d90: 0, d90plus: 0 },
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
  occupancy: 'Let area divided by total lettable area, at month end.',
  gri: 'Annual contracted rent before vacancy and other losses.',
  walt: 'Weighted average lease term: remaining lease years, weighted by annual rent.',
  collected: 'Rent received divided by rent invoiced in the month.',
  arrears: 'Rent invoiced and past its due date, not yet paid.',
  rentSqm: 'Contracted monthly rent divided by let area.',
  opex: 'Operating expenses not recovered from tenants.',
  capRate: 'Net operating income divided by the latest market value of the portfolio.',
};

export const formatRentSqm = (v: number) => `€${v.toFixed(2)}`;
export { formatEuro, formatPercent };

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
    format: formatEuro,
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
    format: formatEuro,
  },
  opex: {
    type: 'column',
    data: opexByCategory,
    category: 'category',
    series: [
      { key: 'budget', name: 'Budget', color: 'chart-comparison' },
      { key: 'actual', name: 'Actual' },
    ],
    format: formatEuro,
  },
  leaseExpiry: {
    type: 'stacked-column',
    data: leaseExpiry,
    category: 'year',
    series: useTypeSeries,
    format: formatEuro,
  },
  rentPerSqm: {
    type: 'bar',
    data: rentPerSqm,
    category: 'property',
    series: [{ key: 'rent', name: 'Rent per sq m' }],
    format: formatRentSqm,
  },
  arrears: {
    type: 'stacked-bar',
    data: arrearsAgeing,
    category: 'property',
    series: arrearsSeries,
    format: formatEuro,
  },
  rentByUse: {
    type: 'donut',
    data: rentByUseType,
    category: 'use',
    series: [{ key: 'rent', name: 'Annual rent' }],
    format: formatEuro,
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

/** A chart in a widget frame with a compact header. */
export function ChartWidget({
  title,
  subtitle,
  info,
  chart,
  variant,
  className,
}: {
  title: string;
  subtitle?: string;
  info?: ReactNode;
  chart: ChartProps;
  variant?: WidgetVariant;
  className?: string;
}) {
  return (
    <Widget variant={variant} className={className}>
      <WidgetHeader title={title} subtitle={subtitle} info={info} actions={widgetActions} />
      <WidgetBody>
        <Chart {...chart} />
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
