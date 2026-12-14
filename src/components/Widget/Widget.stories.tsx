import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import clsx from 'clsx';
import { specDescription } from '../../docs/spec';
import { ChartWidget, OptionLabel, kpiInfo, sampleCharts, widgetActions } from '../../docs/examples/realEstate';
import { Badge } from '../Badge';
import { Button, ButtonGroup, IconButton } from '../Button';
import { Chart } from '../Chart';
import { KpiCard } from '../KpiCard';
import { Widget, WidgetBody, WidgetHeader, widgetCanvas, widgetVariants, type WidgetVariant } from './Widget';
import spec from './Widget.spec.md?raw';

const meta = {
  title: 'Components/Widget',
  component: Widget,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { variant: 'outline', children: null },
  argTypes: {
    variant: { control: 'inline-radio', options: widgetVariants },
    children: { control: false },
  },
  render: (args) => (
    <div className={clsx('max-w-width40 p-xxl', widgetCanvas[args.variant ?? 'outline'])}>
      <Widget {...args}>
        <WidgetHeader title="Net Operating Income" subtitle="All properties, Jan to Dec 2026" actions={widgetActions} />
        <WidgetBody>
          <Chart {...sampleCharts.noi} />
        </WidgetBody>
      </Widget>
    </div>
  ),
} satisfies Meta<typeof Widget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const frameOptions: { variant: WidgetVariant; option: string; name: string; note: string }[] = [
  { variant: 'outline', option: 'A', name: 'Outline', note: '1px line border on a white page. Flat and crisp; closest to the tables.' },
  { variant: 'elevated', option: 'B', name: 'Elevated', note: 'White card with a small shadow on a muted page. Widgets lift off the canvas.' },
  { variant: 'filled', option: 'C', name: 'Filled', note: 'Muted fill, no border or shadow, on a white page. Quietest; groups by tone.' },
];

/** Draft: three frame looks, each on the page background it is designed for. Pick one. */
export const FrameOptions: Story = {
  render: () => (
    <div className="flex flex-col gap-xxxl">
      {frameOptions.map(({ variant, option, name, note }) => (
        <div key={variant} className="flex flex-col gap-xl">
          <OptionLabel option={option} name={name}>
            {note}
          </OptionLabel>
          <div className={clsx('grid grid-cols-3 gap-xxl rounded-xl p-xxl', widgetCanvas[variant])}>
            <KpiCard
              variant={variant}
              label="Net operating income"
              info={kpiInfo.noi}
              value="€17.6M"
              delta={{ value: '+3.4%', direction: 'up', good: true }}
              comparison="vs budget"
            />
            <KpiCard
              variant={variant}
              label="Occupancy"
              info={kpiInfo.occupancy}
              value="94.6%"
              delta={{ value: '+1.2 pp', direction: 'up', good: true }}
              comparison="vs Dec 2025"
            />
            <KpiCard
              variant={variant}
              label="Rent arrears"
              info={kpiInfo.arrears}
              value="€412K"
              delta={{ value: '+8.5%', direction: 'up', good: false }}
              comparison="vs last month"
            />
            <ChartWidget
              className="col-span-2"
              variant={variant}
              title="Net Operating Income"
              subtitle="All properties, Jan to Dec 2026"
              chart={sampleCharts.noi}
            />
            <ChartWidget variant={variant} title="Rent by Use Type" chart={{ ...sampleCharts.rentByUse, size: 's' }} />
          </div>
        </div>
      ))}
    </div>
  ),
};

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

/** Draft: four header (toolbar) layouts on the same chart. They combine `WidgetHeader` props, so more than one can stay. */
export const HeaderOptions: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-xxxl">
      <div className="flex flex-col gap-xl">
        <OptionLabel option="A" name="Compact">
          Title, info icon and ghost actions in one 48px row.
        </OptionLabel>
        <Widget>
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
      <div className="flex flex-col gap-xl">
        <OptionLabel option="B" name="Subtitle and Divider">
          Scope and period under the title, a stroke between header and chart.
        </OptionLabel>
        <Widget>
          <WidgetHeader title="Net Operating Income" subtitle="All properties, Jan to Dec 2026" actions={widgetActions} divider />
          <WidgetBody>
            <Chart {...sampleCharts.noi} />
          </WidgetBody>
        </Widget>
      </div>
      <div className="flex flex-col gap-xl">
        <OptionLabel option="C" name="Toolbar Row">
          A second row for the widget's own controls: period toggle and active filters.
        </OptionLabel>
        <Widget>
          <WidgetHeader
            title="Net Operating Income"
            actions={
              <>
                <IconButton icon="filter" label="Filter" variant="ghost" size="s" />
                {widgetActions}
              </>
            }
            toolbar={
              <>
                <PeriodToggle />
                <Badge size="s" variant="outline" label="Office, Retail" trailingIcon="close-round" onClick={() => {}} />
              </>
            }
          />
          <WidgetBody>
            <Chart {...sampleCharts.noi} />
          </WidgetBody>
        </Widget>
      </div>
      <div className="flex flex-col gap-xl">
        <OptionLabel option="D" name="Actions on Hover">
          Like A, but actions show only while the pointer is over the widget or focus is inside. Hover to see.
        </OptionLabel>
        <Widget>
          <WidgetHeader title="Net Operating Income" subtitle="All properties, Jan to Dec 2026" actions={widgetActions} actionsOnHover />
          <WidgetBody>
            <Chart {...sampleCharts.noi} />
          </WidgetBody>
        </Widget>
      </div>
    </div>
  ),
};
