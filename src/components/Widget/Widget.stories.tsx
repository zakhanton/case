import clsx from 'clsx';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import {
  AsOfDate,
  ChartWidget,
  DateAndPeriod,
  HeaderPeriod,
  StatementWidget,
  kpiInfo,
  sampleCharts,
  widgetActions,
} from '../../docs/examples/realEstate';
import { RawDataWidget, useRawData } from '../../docs/examples/rawData';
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
  render: (args) => (
    <div className="max-w-width40">
      <Widget {...args}>
        <WidgetHeader
          title="Net Operating Income"
          info="Gross rental income minus vacancy, bad debt and non-recoverable operating expenses."
          actions={
            <>
              <HeaderPeriod />
              {widgetActions}
            </>
          }
        />
        <WidgetBody>
          <Chart {...sampleCharts.noi} />
        </WidgetBody>
      </Widget>
    </div>
  ),
} satisfies Meta<typeof Widget>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Compact header: title, info icon and actions in one 48px row. The period is a dropdown `PeriodPicker`, first in the
 * actions: periods to date, rolling periods, or a custom range of days.
 */
export const Default: Story = {};

const filterAction = <IconButton icon="filter-alt-2" label="Filter" variant="ghost" size="s" />;

/**
 * Toolbar row header: a second row for the widget's own controls, here a segmented `PeriodPicker`: Month, Quarter,
 * Year, or Custom (a range of months).
 */
export const ToolbarRow: Story = {
  render: () => (
    <div className="max-w-width40">
      <Widget>
        <WidgetHeader
          title="Net Operating Income"
          info="Gross rental income minus vacancy, bad debt and non-recoverable operating expenses."
          actions={
            <>
              {filterAction}
              {widgetActions}
            </>
          }
          toolbar={<DateAndPeriod />}
        />
        <WidgetBody>
          <Chart {...sampleCharts.noi} />
        </WidgetBody>
      </Widget>
    </div>
  ),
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
 * (Gross Rental Income > Office > properties), and a column group per period with Actual, Budget and Variance.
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
      />
      <KpiCard
        label="Rent arrears"
        info={kpiInfo.arrears}
        date={<AsOfDate align="end" />}
        value="€412K"
        delta={{ value: '+8.5%', direction: 'up', good: false }}
        comparison="vs last month"
      />
      <ChartWidget className="col-span-2" title="Net Operating Income" toolbar={<DateAndPeriod />} chart={sampleCharts.noi} />
      <ChartWidget title="Rent by Use Type" toolbar={<AsOfDate />} chart={{ ...sampleCharts.rentByUse, size: 's' }} />
      <ChartWidget title="Lease Expiry Profile" toolbar={<AsOfDate />} chart={sampleCharts.leaseExpiry} />
      <ChartWidget title="Operating Expenses" toolbar={<DateAndPeriod narrow />} chart={sampleCharts.opex} />
      <ChartWidget title="Rent Arrears by Age" toolbar={<AsOfDate defaultValue="month-end" />} chart={sampleCharts.arrears} />
      <StatementWidget className="col-span-3" />
    </div>
  ),
};
