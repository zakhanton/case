import type { Meta, StoryObj } from '@storybook/react-vite';
import clsx from 'clsx';
import { specDescription } from '../../docs/spec';
import { ChartWidget, OptionLabel, sampleCharts } from '../../docs/examples/realEstate';
import { Chart, categoricalColors, chartLooks, chartTypes, sequentialColors, type ChartColor } from './Chart';
import spec from './Chart.spec.md?raw';

const meta = {
  title: 'Components/Chart',
  component: Chart,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { ...sampleCharts.noi, look: 'grid', size: 'm' },
  argTypes: {
    type: { control: 'select', options: chartTypes },
    look: { control: 'inline-radio', options: chartLooks },
    size: { control: 'inline-radio', options: ['s', 'm', 'l'] },
    data: { control: false },
    series: { control: false },
    format: { control: false },
  },
  render: (args) => (
    <div className="max-w-width40">
      <Chart {...args} />
    </div>
  ),
} satisfies Meta<typeof Chart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Net operating income, actual vs budget (dashed comparison line). Hover for values. */
export const Default: Story = {};

/** Draft: two axis looks on the same charts. Pick one. */
export const LookOptions: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-xxxl">
      <OptionLabel option="A" name="Grid">
        Value axis and light gridlines; exact values on hover. Better for reading between points.
      </OptionLabel>
      <OptionLabel option="B" name="Minimal">
        No value axis or gridlines; values printed on column caps and line ends. Cleaner, for small widgets.
      </OptionLabel>
      {(['griEgi', 'noi', 'rentPerUnit'] as const).map((key) =>
        chartLooks.map((look) => (
          <ChartWidget
            key={`${key}-${look}`}
            title={{ griEgi: 'GRI vs EGI', noi: 'Net Operating Income', rentPerUnit: 'Rent per Unit' }[key]}
            chart={{ ...sampleCharts[key], look }}
          />
        )),
      )}
    </div>
  ),
};

/** Line: change over time. Budget, forecast or prior period as a dashed `chart-comparison` line. */
export const Line: Story = { args: { ...sampleCharts.noi } };

/** Area: one series over time, with a dashed target reference line. */
export const Area: Story = { args: { ...sampleCharts.occupancy } };

/** Several reference lines: the thresholds of an alert, in their status color. */
export const Thresholds: Story = {
  args: {
    ...sampleCharts.occupancy,
    reference: [
      { value: 93, label: 'Warning below 93%', tone: 'warning' },
      { value: 90, label: 'Critical below 90%', tone: 'danger' },
    ],
  },
};

/** Column: compare a few categories. Budget in `chart-comparison`, actual in `chart-1`. */
export const Column: Story = { args: { ...sampleCharts.opex } };

/** Stacked column: parts of a total per category. Lease expiry profile by asset type (drives WALT). */
export const StackedColumn: Story = { args: { ...sampleCharts.leaseExpiry } };

/** Bar: long category names, ranked. One series, so no legend. */
export const Bar: Story = { args: { ...sampleCharts.rentPerUnit } };

/** Stacked bar with ordered buckets: the sequential ramp, light to dark. Arrears ageing by property. */
export const StackedBar: Story = { args: { ...sampleCharts.arrears, size: 'l' } };

/** Donut: share of a whole, 2 to 6 slices. Total in the middle; legend below. */
export const Donut: Story = {
  args: { ...sampleCharts.rentByType },
  render: (args) => (
    <div className="max-w-width23">
      <Chart {...args} />
    </div>
  ),
};

function Swatch({ color, name }: { color: ChartColor; name: string }) {
  const bg: Record<ChartColor, string> = {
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
  return (
    <div className="flex w-24 flex-col gap-s">
      <span className={clsx('h-height3 rounded-lg', bg[color])} />
      <span className="text-body-s text-on-surface">{name}</span>
      <span className="text-caption text-on-surface-muted">{color}</span>
    </div>
  );
}

/** Proposed chart color tokens: categorical (fixed order, never cycled), sequential (ordered buckets), comparison. */
export const Palette: Story = {
  render: () => (
    <div className="flex flex-col gap-xxxl">
      <div className="flex flex-col gap-l">
        <h3 className="text-h5 text-on-surface">Categorical</h3>
        <div className="flex flex-wrap gap-xl">
          {categoricalColors.map((c, i) => (
            <Swatch key={c} color={c} name={`Series ${i + 1}`} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-l">
        <h3 className="text-h5 text-on-surface">Sequential</h3>
        <div className="flex flex-wrap gap-xl">
          {sequentialColors.map((c, i) => (
            <Swatch key={c} color={c} name={`Step ${i + 1}`} />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-l">
        <h3 className="text-h5 text-on-surface">Comparison</h3>
        <Swatch color="chart-comparison" name="Budget, target" />
      </div>
    </div>
  ),
};

/** Loading new values: a skeleton the size of the plot (a circle for a donut), and one for each legend name. */
export const Loading: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-xxl">
      <Chart {...sampleCharts.noi} loading />
      <Chart {...sampleCharts.rentByType} loading />
    </div>
  ),
};
