// Figures of the example dashboard for the assets, legal entities and date picked in its header, and the widgets that
// show them. A stand-in for the portal's data: every number is made up, but they add up across widgets.
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { KpiCard, type KpiCardProps } from '../../components/KpiCard';
import { formatDollar, formatPercent, type ChartProps } from '../../components/Chart';
import type { PeriodValue } from '../../components/PeriodPicker';
import {
  AsOfDate,
  ChartWidget,
  StatementWidget,
  arrearsAgeing,
  arrearsSeries,
  kpiInfo,
  leaseExpiry,
  noiMonthly,
  occupancyMonthly,
  opexByCategory,
  sampleCharts,
  statement,
  statementValues,
  assetTypeSeries,
  type Periods,
  type StatementData,
  type StatementLine,
} from './realEstate';

type RentType = 'multifamily' | 'premium' | 'affordable' | 'retail';

/** One asset of the selection. `share`: how much of it the selected legal entities hold, 0 to 1. */
export interface SelectedAsset {
  id: string;
  name: string;
  share: number;
}

/** Annual contracted rent by type ($M) and occupancy (%) of each asset. `retail`: the ground floor of a mixed-use one. */
const assetFigures: Record<string, { rent: Partial<Record<RentType, number>>; occupancy: number }> = {
  riverside: { rent: { premium: 2.85, retail: 0.35 }, occupancy: 94.6 },
  station: { rent: { multifamily: 2.75, retail: 0.9 }, occupancy: 96.1 },
  westbrook: { rent: { multifamily: 1.3 }, occupancy: 91.2 },
  maple: { rent: { affordable: 1.05 }, occupancy: 98.3 },
  linden: { rent: { affordable: 1.15 }, occupancy: 93.4 },
  northgate: { rent: { multifamily: 1.66 }, occupancy: 97.8 },
  harbor: { rent: { premium: 1.7, retail: 0.3 }, occupancy: 89.7 },
  elm: { rent: { multifamily: 1.0 }, occupancy: 97.5 },
  kingsway: { rent: { premium: 1.56 }, occupancy: 92.8 },
  canal: { rent: { premium: 0.76, retail: 0.2 }, occupancy: 99.1 },
  southfield: { rent: { affordable: 1.25 }, occupancy: 90.6 },
  oakwood: { rent: { multifamily: 1.7 }, occupancy: 88.9 },
  market: { rent: { multifamily: 0.5, retail: 0.2 }, occupancy: 94.2 },
  brookside: { rent: { affordable: 0.8 }, occupancy: 97.0 },
};

/** A number from -1 to 1 that is always the same for a text, so figures vary but don't change between views. */
const vary = (text: string) => {
  const seed = [...text].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
  return ((seed % 201) - 100) / 100;
};
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const signed = (v: number, unit: string) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(1)}${unit}`;

export interface DashboardData {
  kpis: Record<'noi' | 'occupancy' | 'arrears', Pick<KpiCardProps, 'value' | 'delta' | 'comparison' | 'trend' | 'target'>>;
  charts: Record<'noi' | 'rentByType' | 'leaseExpiry' | 'opex' | 'arrears' | 'occupancy' | 'griEgi', ChartProps>;
  statement: StatementData;
}

/** Every figure of the dashboard for a selection. `date` is the dashboard date as text; `yesterday` is the base case. */
export function dashboardData(assets: SelectedAsset[], date = 'yesterday'): DashboardData {
  const dateFactor = date === 'yesterday' ? 1 : 1 + vary(date) * 0.03;
  const types = assetTypeSeries.map((u) => ({ ...u, key: u.key as RentType }));
  const holdings = assets.map((a) => {
    const rent = Object.fromEntries(
      types.map((u) => [u.key, (assetFigures[a.id].rent[u.key] ?? 0) * 1e6 * a.share * dateFactor]),
    ) as Record<RentType, number>;
    return { ...a, rent, total: sum(Object.values(rent)), occupancy: assetFigures[a.id].occupancy };
  });
  const gri = sum(holdings.map((h) => h.total));
  const selection = `${assets.map((a) => `${a.id}${a.share}`).join()}${date}`;
  const occupancy = Math.min(100, sum(holdings.map((h) => h.occupancy * h.total)) / gri + (dateFactor - 1) * 30);

  // Statement: the same lines as the sample statement, with rent per type and asset, costs scaled to the rent.
  const baseRent = 21.65e6;
  const cost = (id: string, base: number) =>
    sum(holdings.map((h) => (base / baseRent) * h.total * (1 + vary(h.id + id) * 0.15)));
  const rentLines: StatementLine[] = types
    .map((u) => ({ type: u, held: holdings.filter((h) => h.rent[u.key] > 0) }))
    .filter(({ held }) => held.length > 0)
    .map(({ type, held }) => ({
      id: type.key,
      name: type.name,
      kind: 'formula',
      info: `Contracted rent of ${type.name.toLowerCase()} units: the sum of the properties below.`,
      children: held.map((h) => ({
        id: `${type.key}-${h.id}`,
        name: h.name,
        kind: 'variable',
        info: 'Contracted rent from the rent roll.',
        actual: h.rent[type.key],
        budget: h.rent[type.key] * (0.99 + vary(h.id + type.key) * 0.02),
      })),
    }));
  const offset = occupancy - 94.6;
  const shift = (values: Periods, by: number) => values.map((v) => Math.min(100, v + by)) as Periods;
  const scale = (values: Periods, by: number) => values.map((v) => v * by) as Periods;
  const lines = statement.map((line): StatementLine => {
    if (line.id === 'gri') return { ...line, children: rentLines };
    if (line.id === 'opex')
      return { ...line, children: line.children!.map((c) => ({ ...c, actual: cost(c.id, c.actual!), budget: cost(c.id, c.budget!) })) };
    if (line.id === 'ratios')
      return {
        ...line,
        children: line.children!.map((c) => {
          if (!c.periods) return c;
          const { actual, budget } = c.periods;
          if (c.id === 'occupancy') return { ...c, periods: { actual: shift(actual, offset), budget: shift(budget, offset * 0.6) } };
          const by = 1 + vary(selection + c.id) * 0.12;
          return { ...c, periods: { actual: scale(actual, by), budget: scale(budget, by) } };
        }),
      };
    return { ...line, actual: cost(line.id, line.actual!), budget: cost(line.id, line.budget!) };
  });
  const values = statementValues(lines);
  const noi = values.get('noi')!;
  const egi = values.get('egi')!;
  const noiDelta = (noi.actual[4] / noi.budget[4] - 1) * 100;

  const monthsActual = sum(noiMonthly.map((m) => m.actual));
  const monthsBudget = sum(noiMonthly.map((m) => m.budget));
  const occupancyRows = occupancyMonthly.map((m, i) => ({
    month: m.month,
    occupancy: Math.min(100, i === 11 ? occupancy : m.occupancy + offset + vary(selection + m.month) * 0.4),
  }));
  const occupancyDelta = occupancy - occupancyRows[0].occupancy;

  const arrears = holdings
    .map((h) => {
      const base = arrearsAgeing[Math.abs(Math.round(vary(h.id) * 100)) % 4];
      const by = h.total / 3.2e6;
      return { property: h.name, d30: base.d30 * by, d60: base.d60 * by, d90: base.d90 * by, d90plus: base.d90plus * by };
    })
    .sort((a, b) => sum([b.d30, b.d60, b.d90, b.d90plus]) - sum([a.d30, a.d60, a.d90, a.d90plus]));
  const arrearsTotal = sum(arrears.flatMap((a) => [a.d30, a.d60, a.d90, a.d90plus]));
  const arrearsShape = [380, 371, 395, 402, 388, 391, 399, 405, 398, 401, 380, 412];
  const arrearsTrend = arrearsShape.map((v, i) =>
    i === 11 ? arrearsTotal : (v / 412) * arrearsTotal * (1 + vary(selection + i) * 0.06),
  );
  const arrearsDelta = (arrearsTotal / arrearsTrend[10] - 1) * 100;

  const rentOfType = (key: RentType) => sum(holdings.map((h) => h.rent[key]));
  const expiryTotal = (key: RentType) => sum(leaseExpiry.map((y) => y[key]));

  return {
    kpis: {
      noi: {
        value: formatDollar(noi.actual[4]),
        delta: { value: signed(noiDelta, '%'), direction: noiDelta < 0 ? 'down' : 'up', good: noiDelta >= 0 },
        comparison: 'vs budget',
      },
      occupancy: {
        value: formatPercent(occupancy),
        delta: { value: signed(occupancyDelta, ' pp'), direction: occupancyDelta < 0 ? 'down' : 'up', good: occupancyDelta >= 0 },
        comparison: 'vs Dec 2025',
        trend: occupancyRows.map((m) => m.occupancy),
        target: { label: 'Target 95%', progress: occupancy / 95 },
      },
      arrears: {
        value: formatDollar(arrearsTotal),
        delta: { value: signed(arrearsDelta, '%'), direction: arrearsDelta < 0 ? 'down' : 'up', good: arrearsDelta < 0 },
        comparison: 'vs last month',
        trend: arrearsTrend,
      },
    },
    charts: {
      noi: {
        ...sampleCharts.noi,
        data: noiMonthly.map((m) => ({
          month: m.month,
          actual: (m.actual / monthsActual) * noi.actual[4],
          budget: (m.budget / monthsBudget) * noi.budget[4],
        })),
      },
      // Every type stays in the data, also without rent, so each keeps its color whatever is selected.
      rentByType: { ...sampleCharts.rentByType, size: 's', data: types.map((u) => ({ type: u.name, rent: rentOfType(u.key) })) },
      leaseExpiry: {
        ...sampleCharts.leaseExpiry,
        data: leaseExpiry.map((y) => ({
          quarter: y.quarter,
          ...Object.fromEntries(types.map((u) => [u.key, (y[u.key] / expiryTotal(u.key)) * rentOfType(u.key)])),
        })),
      },
      opex: {
        ...sampleCharts.opex,
        data: opexByCategory.map((c) => {
          const line = values.get(`opex-${c.category}`)!;
          return { category: c.category, budget: -line.budget[4], actual: -line.actual[4] };
        }),
      },
      arrears: { ...sampleCharts.arrears, series: arrearsSeries, data: arrears.slice(0, 6) },
      occupancy: { ...sampleCharts.occupancy, data: occupancyRows },
      griEgi: {
        ...sampleCharts.griEgi,
        data: [0, 1, 2, 3].map((q) => ({
          quarter: `Q${q + 1}`,
          gri: values.get('gri')!.actual[q],
          egi: egi.actual[q],
        })),
      },
    },
    statement: { lines, values, thousands: gri < 10e6 },
  };
}

/** The figures quick filter conditions use, of one asset as a whole on a date. */
export function assetMetrics(id: string, date?: string) {
  const { statement: s, charts } = dashboardData([{ id, name: id, share: 1 }], date);
  const { actual, budget } = s.values.get('noi')!;
  const { d30, d60, d90, d90plus } = charts.arrears.data[0];
  return {
    occupancy: s.values.get('occupancy')!.actual[4],
    noi: actual[4],
    noiVsBudget: actual[4] / budget[4] - 1,
    // Share of the annual rent that is past due.
    arrears: sum([d30, d60, d90, d90plus].map(Number)) / s.values.get('gri')!.actual[4],
  };
}

/** How long the example "server" takes, in ms: a couple of seconds, as in the portal. */
const LOADING_TIME = 2000;

/**
 * Loads the figures of a selection: right away the first time, then after `LOADING_TIME` for every new selection.
 * While `loading`, `data` still holds the previous figures (widgets show skeletons in their shape). A selection changed
 * again while loading starts over; changed back to the loaded one, it needs no loading.
 */
export function useDashboardData(assets: SelectedAsset[], date: string) {
  const query = JSON.stringify({ assets, date });
  const [loaded, setLoaded] = useState(query);
  const loading = query !== loaded;
  useEffect(() => {
    if (query === loaded) return;
    const timer = setTimeout(() => setLoaded(query), LOADING_TIME);
    return () => clearTimeout(timer);
  }, [query, loaded]);
  const data = useMemo(() => {
    const q = JSON.parse(loaded) as { assets: SelectedAsset[]; date: string };
    return dashboardData(q.assets, q.date);
  }, [loaded]);
  return useMemo(() => ({ data, loading }), [data, loading]);
}

/** The figures the dashboard's widgets show. Without a dashboard around them: Riverside Lofts. */
export const DashboardDataContext = createContext<{ data: DashboardData; loading: boolean }>({
  data: dashboardData([{ id: 'riverside', name: 'Riverside Lofts', share: 1 }]),
  loading: false,
});

const kpiLabels = { noi: 'Net operating income', occupancy: 'Occupancy', arrears: 'Rent arrears' };

/** A KPI card with the figures of the dashboard's selection. */
export function DashboardKpi({ metric }: { metric: keyof DashboardData['kpis'] }) {
  const { data, loading } = useContext(DashboardDataContext);
  return (
    <KpiCard
      label={kpiLabels[metric]}
      info={kpiInfo[metric]}
      date={<AsOfDate align="end" />}
      loading={loading}
      {...data.kpis[metric]}
    />
  );
}

/** A chart widget with the figures of the dashboard's selection. */
export function DashboardChart({
  metric,
  ...rest
}: {
  metric: keyof DashboardData['charts'];
  title: string;
  date?: PeriodValue;
  period?: 'segmented' | 'dropdown';
}) {
  const { data, loading } = useContext(DashboardDataContext);
  return <ChartWidget {...rest} loading={loading} chart={data.charts[metric]} />;
}

/** The Budget vs Actual table widget with the figures of the dashboard's selection. */
export function DashboardStatement() {
  const { data, loading } = useContext(DashboardDataContext);
  return <StatementWidget data={data.statement} loading={loading} />;
}
