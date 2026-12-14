import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { OptionLabel } from '../../docs/examples/realEstate';
import { widgetVariants } from '../Widget';
import { KpiCard } from './KpiCard';
import spec from './KpiCard.spec.md?raw';

const meta = {
  title: 'Components/KpiCard',
  component: KpiCard,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    label: 'Net operating income',
    value: '€17.6M',
    delta: { value: '+3.4%', direction: 'up', good: true },
    comparison: 'vs budget',
    layout: 'stacked',
    variant: 'outline',
  },
  argTypes: {
    layout: { control: 'inline-radio', options: ['stacked', 'inline'] },
    variant: { control: 'inline-radio', options: widgetVariants },
    icon: { control: 'text' },
  },
  render: (args) => (
    <div className="max-w-width23">
      <KpiCard {...args} />
    </div>
  ),
} satisfies Meta<typeof KpiCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Draft: four KPI card layouts with the same portfolio metrics. They are props of one component, so more than one can stay. */
export const LayoutOptions: Story = {
  render: () => (
    <div className="flex flex-col gap-xxxl">
      <div className="flex flex-col gap-xl">
        <OptionLabel option="A" name="Classic">
          Label, big value, change badge and what it compares with.
        </OptionLabel>
        <div className="grid grid-cols-4 gap-xxl">
          <KpiCard label="Net operating income" value="€17.6M" delta={{ value: '+3.4%', direction: 'up', good: true }} comparison="vs budget" />
          <KpiCard label="Occupancy" value="94.6%" delta={{ value: '+1.2 pp', direction: 'up', good: true }} comparison="vs Dec 2025" />
          <KpiCard label="WALT" value="4.8" unit="years" delta={{ value: '−0.3 yrs', direction: 'down', good: false }} comparison="vs Dec 2025" />
          <KpiCard label="Rent arrears" value="€412K" delta={{ value: '+8.5%', direction: 'up', good: false }} comparison="vs last month" />
        </div>
      </div>
      <div className="flex flex-col gap-xl">
        <OptionLabel option="B" name="With Trend">
          Classic plus a 12-month sparkline: shows direction, not exact values.
        </OptionLabel>
        <div className="grid grid-cols-4 gap-xxl">
          <KpiCard
            label="Net operating income"
            value="€1.58M"
            unit="Dec"
            delta={{ value: '+5.3%', direction: 'up', good: true }}
            comparison="vs budget"
            trend={[1.38, 1.41, 1.36, 1.44, 1.47, 1.45, 1.5, 1.52, 1.49, 1.55, 1.53, 1.58]}
          />
          <KpiCard
            label="Gross rental income"
            value="€21.6M"
            delta={{ value: '+2.1%', direction: 'up', good: true }}
            comparison="vs 2025"
            trend={[20.9, 21.0, 21.0, 21.1, 21.2, 21.2, 21.3, 21.4, 21.4, 21.5, 21.5, 21.6]}
          />
          <KpiCard
            label="Rent per sq m"
            value="€18.40"
            unit="/ month"
            delta={{ value: '0.0%', direction: 'flat' }}
            comparison="vs last quarter"
            trend={[18.1, 18.2, 18.2, 18.3, 18.4, 18.3, 18.4, 18.4, 18.5, 18.4, 18.4, 18.4]}
          />
          <KpiCard
            label="Operating expenses"
            value="€4.19M"
            delta={{ value: '+4.0%', direction: 'up', good: false }}
            comparison="vs budget"
            trend={[3.9, 3.95, 3.97, 4.0, 4.02, 4.05, 4.08, 4.1, 4.12, 4.15, 4.17, 4.19]}
          />
        </div>
      </div>
      <div className="flex flex-col gap-xl">
        <OptionLabel option="C" name="With Target">
          Classic plus a meter towards the target or budget.
        </OptionLabel>
        <div className="grid grid-cols-4 gap-xxl">
          <KpiCard
            label="Occupancy"
            value="94.6%"
            delta={{ value: '+1.2 pp', direction: 'up', good: true }}
            comparison="vs Dec 2025"
            target={{ label: 'Target 95%', progress: 94.6 / 95 }}
          />
          <KpiCard
            label="Net operating income"
            value="€17.6M"
            delta={{ value: '+3.4%', direction: 'up', good: true }}
            comparison="vs budget"
            target={{ label: '103% of €17.0M budget', progress: 1 }}
          />
          <KpiCard
            label="Rent collected"
            value="96.8%"
            delta={{ value: '−0.6 pp', direction: 'down', good: false }}
            comparison="vs last month"
            target={{ label: 'Target 98%', progress: 96.8 / 98 }}
          />
          <KpiCard
            label="Leases renewed"
            value="31"
            unit="of 42"
            comparison="due in 2026"
            target={{ label: '74% renewed', progress: 31 / 42 }}
          />
        </div>
      </div>
      <div className="flex flex-col gap-xl">
        <OptionLabel option="D" name="Inline">
          Icon tile, label and value in one row, change on the right. Denser, for a row of KPIs above charts.
        </OptionLabel>
        <div className="grid grid-cols-2 gap-xxl">
          <KpiCard layout="inline" icon="money" label="Net operating income" value="€17.6M" delta={{ value: '+3.4%', direction: 'up', good: true }} comparison="vs budget" />
          <KpiCard layout="inline" icon="home" label="Occupancy" value="94.6%" delta={{ value: '+1.2 pp', direction: 'up', good: true }} comparison="vs Dec 2025" />
          <KpiCard layout="inline" icon="calendar" label="WALT" value="4.8" unit="years" delta={{ value: '−0.3 yrs', direction: 'down', good: false }} comparison="vs Dec 2025" />
          <KpiCard layout="inline" icon="wallet" label="Rent arrears" value="€412K" delta={{ value: '+8.5%', direction: 'up', good: false }} comparison="vs last month" />
        </div>
      </div>
    </div>
  ),
};

/** Delta colors follow whether the change is good news, not its direction. */
export const DeltaStates: Story = {
  render: () => (
    <div className="grid grid-cols-4 gap-xxl">
      <KpiCard label="Occupancy" value="94.6%" delta={{ value: '+1.2 pp', direction: 'up', good: true }} comparison="Up, good" />
      <KpiCard label="Rent arrears" value="€412K" delta={{ value: '+8.5%', direction: 'up', good: false }} comparison="Up, bad" />
      <KpiCard label="Vacancy" value="5.4%" delta={{ value: '−1.2 pp', direction: 'down', good: true }} comparison="Down, good" />
      <KpiCard label="Rent per sq m" value="€18.40" delta={{ value: '0.0%', direction: 'flat' }} comparison="Flat" />
    </div>
  ),
};

/** With an info tooltip on the label: hover or focus the icon. */
export const WithInfo: Story = {
  args: {
    label: 'Cap rate',
    value: '5.4%',
    delta: { value: '+0.2 pp', direction: 'up', good: false },
    comparison: 'vs last valuation',
    info: 'Net operating income divided by the latest market value of the portfolio.',
  },
};
