import type { ReactNode } from 'react';
import clsx from 'clsx';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import {
  AsOfDate,
  ChartWidget,
  HeaderPeriod,
  StatementWidget,
  ToolbarPeriod,
  exampleYesterday,
  kpiInfo,
  sampleCharts,
  useAsOfDate,
  widgetActions,
} from '../../docs/examples/realEstate';
import { RawDataWidget, useRawData } from '../../docs/examples/rawData';
import { DashboardDateProvider } from '../PeriodPicker';
import { IconButton } from '../Button';
import { Chart } from '../Chart';
import { KpiCard } from '../KpiCard';
import { Widget, WidgetBody, WidgetHeader } from './Widget';
import spec from './Widget.spec.md?raw';

const meta = {
  title: 'Components/Widget',
  component: Widget,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { children: null },
  argTypes: { children: { control: false } },
  render: (args) => onDashboard(<NoiWidget className={args.className} />),
} satisfies Meta<typeof Widget>;

const filterAction = <IconButton icon="filter-alt-2" label="Filter" variant="ghost" size="s" />;

/**
 * NOI widget with its date (following the dashboard date) and its period: a `dropdown` in the compact header
 * actions, or a `segmented` picker in a toolbar row.
 */
function NoiWidget({ toolbarRow = false, className }: { toolbarRow?: boolean; className?: string }) {
  const date = useAsOfDate();
  return (
    <Widget className={className}>
      <WidgetHeader
        title="Net Operating Income"
        info="Gross rental income minus vacancy, bad debt and non-recoverable operating expenses."
        date={date.picker}
        dateChanged={date.changed}
        actions={
          <>
            {toolbarRow ? filterAction : <HeaderPeriod />}
            {widgetActions}
          </>
        }
        toolbar={toolbarRow ? <ToolbarPeriod /> : undefined}
      />
      <WidgetBody>
        <Chart {...sampleCharts.noi} />
      </WidgetBody>
    </Widget>
  );
}

/** On a dashboard whose date is yesterday (12/14/2026), so the widget date starts as the ghost calendar icon. */
function onDashboard(node: ReactNode) {
  return (
    <DashboardDateProvider date={exampleYesterday}>
      <div className="max-w-width40">{node}</div>
    </DashboardDateProvider>
  );
}

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Compact header: title, info icon and actions in one 48px row. The date is the ghost calendar icon, first in the
 * actions, while it shows the dashboard date; pick another date and it becomes a date button in a toolbar row under
 * the title. The period is a dropdown `PeriodPicker` (`line-up` icon) after it: periods to date, rolling
 * periods, or a custom range of days.
 */
export const Default: Story = {};

/**
 * Toolbar row header: a second row for the widget's own controls, here a segmented `PeriodPicker`: Month, Quarter,
 * Year, or Custom (a range of months).
 */
export const ToolbarRow: Story = {
  render: () => onDashboard(<NoiWidget toolbarRow />),
};

/** A raw data table widget at a fixed height (in a page it fills the board). */
function RawData({ className }: { className?: string }) {
  const state = useRawData();
  return (
    <div className={clsx('flex h-height40 flex-col *:min-h-0 *:flex-1', className)}>
      <RawDataWidget state={state} />
    </div>
  );
}

/**
 * Labeled controls (`controls`) between the title and the actions: switches that change what the widget shows
 * ("T12 actuals" adds a pinned total at the right, "Financial categories" groups the rows) and the Rows filter, an
 * outline button with the funnel as its trailing icon.
 */
export const Controls: Story = {
  render: () => <RawData />,
};

/** Narrower than `sm`, the controls move to a line of their own under the title row, so the title keeps its room. */
export const ControlsNarrow: Story = {
  render: () => <RawData className="max-w-width30" />,
};

/**
 * A table widget: budget vs actual statement with formulas and variables in rows, nested up to three levels
 * (Gross Rental Income > Multifamily > properties), and a column group per period with Actual, Budget and Variance.
 * The first column is pinned while the table scrolls sideways. The Columns action in the header shows and hides
 * periods and values (Variance % is off at first). Hover a line name for its info.
 */
export const WithTable: Story = {
  render: () => <StatementWidget />,
};

/**
 * A dashboard: a row of KPI cards, chart widgets and a table widget, each with its own period. Wide widgets use the
 * segmented picker in the toolbar row (Net Operating Income) or the dropdown in the compact header (Budget vs Actual);
 * narrow widgets put the dropdown in the toolbar row so the title keeps its room. Snapshot widgets pick one date
 * ("as of"). Widgets are `gap-xxl` apart.
 */
export const Dashboard: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-xxl">
      <KpiCard
        label="Net operating income"
        info={kpiInfo.noi}
        date={<AsOfDate align="end" />}
        value="$17.6M"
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
      />
      <KpiCard
        label="Rent arrears"
        info={kpiInfo.arrears}
        date={<AsOfDate align="end" />}
        value="$412K"
        delta={{ value: '+8.5%', direction: 'up', good: false }}
        comparison="vs last month"
      />
      <ChartWidget className="col-span-2" title="Net Operating Income" date="yesterday" period="segmented" chart={sampleCharts.noi} />
      <ChartWidget title="Rent by Asset Type" date="yesterday" chart={{ ...sampleCharts.rentByType, size: 's' }} />
      <ChartWidget title="Lease Expiry Profile" date="yesterday" chart={sampleCharts.leaseExpiry} />
      <ChartWidget title="Operating Expenses" date="yesterday" period="dropdown" chart={sampleCharts.opex} />
      <ChartWidget title="Rent Arrears by Age" date="month-end" chart={sampleCharts.arrears} />
      <StatementWidget className="col-span-3" />
    </div>
  ),
};
