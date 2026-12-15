import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { ChartWidget, StatementTable, kpiInfo, sampleCharts, widgetActions } from '../../docs/examples/realEstate';
import { Button, ButtonGroup, IconButton } from '../Button';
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
          actions={widgetActions}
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

/** Compact header: title, info icon and ghost actions in one 48px row. */
export const Default: Story = {};

function PeriodToggle() {
  const [period, setPeriod] = useState('Month');
  return (
    <ButtonGroup size="s" label="Period">
      {['Month', 'Quarter', 'Year'].map((p) => (
        <Button key={p} pressed={period === p} onClick={() => setPeriod(p)}>
          {p}
        </Button>
      ))}
    </ButtonGroup>
  );
}

const filterAction = <IconButton icon="filter" label="Filter" variant="ghost" size="s" />;

/** Toolbar row header: a second row for the widget's own controls, here a period toggle. */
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
          toolbar={<PeriodToggle />}
        />
        <WidgetBody>
          <Chart {...sampleCharts.noi} />
        </WidgetBody>
      </Widget>
    </div>
  ),
};

/**
 * A table widget: budget vs actual statement with formulas and variables in rows, nested up to three levels
 * (expand Gross Rental Income, then Office). The table runs edge to edge in a `flush` body with `framed={false}`;
 * hover a line name for its info.
 */
export const WithTable: Story = {
  render: () => (
    <Widget>
      <WidgetHeader
        title="Budget vs Actual"
        info="Portfolio income statement for 2026: actual against budget, with key ratios."
        actions={widgetActions}
        toolbar={<PeriodToggle />}
      />
      <WidgetBody flush>
        <StatementTable />
      </WidgetBody>
    </Widget>
  ),
};

/** A dashboard: a row of KPI cards, chart widgets with compact or toolbar row headers, and a table widget. Widgets are `gap-xxl` apart. */
export const Dashboard: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-xxl">
      <KpiCard
        label="Net operating income"
        info={kpiInfo.noi}
        value="€17.6M"
        delta={{ value: '+3.4%', direction: 'up', good: true }}
        comparison="vs budget"
      />
      <KpiCard
        label="Occupancy"
        info={kpiInfo.occupancy}
        value="94.6%"
        delta={{ value: '+1.2 pp', direction: 'up', good: true }}
        comparison="vs Dec 2025"
      />
      <KpiCard
        label="Rent arrears"
        info={kpiInfo.arrears}
        value="€412K"
        delta={{ value: '+8.5%', direction: 'up', good: false }}
        comparison="vs last month"
      />
      <ChartWidget className="col-span-2" title="Net Operating Income" toolbar={<PeriodToggle />} chart={sampleCharts.noi} />
      <ChartWidget title="Rent by Use Type" chart={{ ...sampleCharts.rentByUse, size: 's' }} />
      <ChartWidget title="Lease Expiry Profile" chart={sampleCharts.leaseExpiry} />
      <ChartWidget title="Operating Expenses" chart={sampleCharts.opex} />
      <ChartWidget title="Rent Arrears by Age" chart={sampleCharts.arrears} />
      <Widget className="col-span-3">
        <WidgetHeader title="Budget vs Actual" actions={widgetActions} />
        <WidgetBody flush>
          <StatementTable defaultOpen={['gri']} />
        </WidgetBody>
      </Widget>
    </div>
  ),
};
