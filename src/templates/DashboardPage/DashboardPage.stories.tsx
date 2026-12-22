import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { templateFrame } from '../../docs/templateFrame';
import { deviceFrame } from '../../docs/deviceFrame';
import { PortfolioDashboard } from '../../docs/examples/dashboard';
import {
  AsOfDate,
  ChartWidget,
  StatementWidget,
  kpiInfo,
  sampleCharts,
} from '../../docs/examples/realEstate';
import { KpiCard } from '../../components/KpiCard';
import { DashboardGrid, DashboardItem, DashboardPage, DashboardRow } from './DashboardPage';
import spec from './DashboardPage.spec.md?raw';

/** KPI cards with different settings: the plain one stretches to the height of the one with a trend and a target. */
const kpiRow = (
  <DashboardRow>
    <KpiCard
      label="Net operating income"
      info={kpiInfo.noi}
      date={<AsOfDate align="end" />}
      value="€17.6M"
      delta={{ value: '+3.4%', direction: 'up', good: true }}
      comparison="vs budget"
    />
    <KpiCard
      label="Occupancy"
      info={kpiInfo.occupancy}
      date={<AsOfDate align="end" />}
      value="94.6%"
      delta={{ value: '+1.2 pp', direction: 'up', good: true }}
      comparison="vs Dec 2025"
      trend={[92.1, 92.4, 92.2, 92.9, 93.3, 93.1, 93.6, 93.8, 94.0, 94.1, 94.4, 94.6]}
      target={{ label: 'Target 95%', progress: 94.6 / 95 }}
    />
    <KpiCard
      label="Rent arrears"
      info={kpiInfo.arrears}
      date={<AsOfDate align="end" />}
      value="€412K"
      delta={{ value: '+8.5%', direction: 'up', good: false }}
      comparison="vs last month"
      trend={[380, 371, 395, 402, 388, 391, 399, 405, 398, 401, 380, 412]}
    />
  </DashboardRow>
);

const rows = (
  <>
    {kpiRow}
    <DashboardRow>
      <DashboardItem width="two-thirds">
        <ChartWidget title="Net Operating Income" date="yesterday" period="segmented" chart={sampleCharts.noi} />
      </DashboardItem>
      <ChartWidget title="Rent by Use Type" date="yesterday" chart={{ ...sampleCharts.rentByUse, size: 's' }} />
    </DashboardRow>
    <DashboardRow>
      <ChartWidget title="Lease Expiry Profile" date="yesterday" chart={sampleCharts.leaseExpiry} />
      <ChartWidget title="Operating Expenses" date="yesterday" period="dropdown" chart={sampleCharts.opex} />
      <ChartWidget title="Rent Arrears by Age" date="month-end" chart={sampleCharts.arrears} />
    </DashboardRow>
    <DashboardRow>
      <ChartWidget title="Occupancy" date="yesterday" period="segmented" chart={sampleCharts.occupancy} />
      <ChartWidget title="Gross and Effective Income" date="yesterday" period="segmented" chart={sampleCharts.griEgi} />
    </DashboardRow>
    <DashboardRow>
      <StatementWidget />
    </DashboardRow>
  </>
);

const meta = {
  title: 'Templates/DashboardPage',
  component: DashboardPage,
  decorators: [templateFrame],
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
  args: { navigation: null },
  render: () => <PortfolioDashboard>{rows}</PortfolioDashboard>,
} satisfies Meta<typeof DashboardPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A portfolio dashboard with every row shape: three KPI cards (thirds), a two-thirds chart next to a one-third chart,
 * three charts, two halves, and a full-width table widget. Items in a row have the same height. Collapse the menu:
 * on a 1280px screen the content area passes 1024px and the grid goes from 2 to 3 columns.
 *
 * The header: a favorite toggle, then the filters: one asset (Riverside Offices), its legal entities, and the
 * dashboard date (yesterday, 12/14/2026, the latest complete data). Change the date: every widget's date follows it; period charts also keep their own period.
 */
export const Default: Story = {};

/** The same dashboard with the menu collapsed: more room for the content area, so more columns at the same screen width. */
export const CollapsedNavigation: Story = {
  render: () => <PortfolioDashboard collapsed>{rows}</PortfolioDashboard>,
};

/**
 * Asset filter open: one asset at a time by default (a click picks it and closes the list). Turn on "Select
 * multiple" for checkboxes and an "All assets" item; changes wait for Apply in the floating footer. The badge then
 * shows "3 assets" or "All assets". With more than 8 assets the list has a search field.
 */
export const AssetFilter: Story = {
  name: 'Asset Filter',
  render: () => <PortfolioDashboard open="assets">{rows}</PortfolioDashboard>,
};

/**
 * Several assets: the legal entity list depends on them and is grouped by asset. Entities of an asset picked later
 * come in selected; entities of an asset taken out drop out. The badge counts them, selected of available ("7 of 7").
 */
export const LegalEntityFilter: Story = {
  name: 'Legal Entity Filter',
  render: () => (
    <PortfolioDashboard open="entities" initialAssets={['riverside', 'station', 'linden']}>
      {rows}
    </PortfolioDashboard>
  ),
};

/**
 * Dashboard date open: one day (yesterday by default, "End of last month"…, or a custom day; shown as MM/DD/YYYY), never a period. Every widget
 * shows data as of it in its own date picker and can get its own date (to explore values on other dates) until the
 * dashboard date changes again. Charts over a period (NOI, occupancy, opex, GRI/EGI) also have a period picker.
 */
export const DateFilter: Story = {
  name: 'Date Filter',
  render: () => <PortfolioDashboard open="date">{rows}</PortfolioDashboard>,
};

/** The grid alone in a box you can resize (drag its bottom-right corner): the label shows its width and column count. */
function ResizableGrid() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const columns = width >= 1024 ? 3 : width >= 768 ? 2 : 1;
  return (
    <div className="flex h-full flex-col gap-l overflow-auto bg-surface p-xxl">
      <span className="text-body-s text-on-surface-muted">
        Grid width {width}px · {columns} {columns === 1 ? 'column' : 'columns'} (1 below 768, 2 from 768, 3 from 1024)
      </span>
      <div className="max-w-full min-w-width15 resize-x overflow-hidden rounded-xl border border-dashed border-line p-xxl">
        <div ref={ref}>
          <DashboardGrid>{rows}</DashboardGrid>
        </div>
      </div>
    </div>
  );
}

/**
 * Breakpoints: the grid alone in a resizable box. Narrow it to see each row rearrange inside itself: on 2 columns
 * items pair up and a row of three becomes a pair and one full-width item; on 1 column every item takes the whole line.
 */
export const Breakpoints: Story = {
  render: () => <ResizableGrid />,
};

/** Loading: a `DashboardPageSkeleton` (KPI row and chart row) in the same grid, so nothing moves when the data arrives. */
export const Loading: Story = {
  render: () => <PortfolioDashboard loading />,
};

/**
 * Phone (384px): the menu is a drawer behind the menu button, the page header stacks (favorite and filters on the
 * second line, wrapping), and every widget takes the whole width (1 column), in row order. Filter dropdowns stay on
 * the screen.
 */
export const Mobile: Story = {
  decorators: [deviceFrame('phone')],
};

/** Tablet in portrait (768px): the menu is a drawer, so the content area keeps the whole width: 2 columns. */
export const Tablet: Story = {
  decorators: [deviceFrame('tablet')],
};
