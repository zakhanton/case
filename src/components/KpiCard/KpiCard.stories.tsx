import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { specDescription } from '../../docs/spec';
import { AsOfDate, kpiInfo } from '../../docs/examples/realEstate';
import { KpiCard } from './KpiCard';
import spec from './KpiCard.spec.md?raw';

const meta = {
  title: 'Components/KpiCard',
  component: KpiCard,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    label: 'Net operating income',
    info: kpiInfo.noi,
    value: '$17.6M',
    delta: { value: '+3.4%', direction: 'up', good: true },
    comparison: 'vs budget',
  },
  argTypes: {
    info: { control: 'text' },
    onMoreInfo: { control: false },
  },
  render: (args) => (
    <div className="max-w-width23">
      <KpiCard {...args} />
    </div>
  ),
} satisfies Meta<typeof KpiCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Classic card. Hover the info icon for the short description and the "More Info" button; click it for the full description. */
export const Default: Story = {};

/**
 * With its own date (`date`) in the top right corner: a ghost calendar icon while it shows the dashboard date
 * (yesterday here). Pick another date to see the value on that day: the icon becomes a date button in the same
 * corner. No period picker: the comparison period is a widget setting.
 */
export const WithDate: Story = {
  args: { date: <AsOfDate align="end" /> },
  argTypes: { date: { control: false } },
};

/** The value crosses a threshold of an alert: a badge names it, and the stroke takes the level's color. */
export const WithAlert: Story = {
  argTypes: { alert: { control: false } },
  render: () => (
    <div className="@container">
      <div className="grid grid-cols-1 gap-xxl cq-md:grid-cols-3">
        <KpiCard
          label="Occupancy"
          info={kpiInfo.occupancy}
          value="92.1%"
          alert={{ label: 'Warning below 93%', level: 'warning' }}
          delta={{ value: '−0.8 pp', direction: 'down', good: false }}
          comparison="vs Nov 2026"
        />
        <KpiCard
          label="Occupancy"
          info={kpiInfo.occupancy}
          value="88.9%"
          alert={{ label: 'Critical below 90%', level: 'critical' }}
          delta={{ value: '−2.4 pp', direction: 'down', good: false }}
          comparison="vs Nov 2026"
        />
        <KpiCard
          label="Occupancy"
          info={kpiInfo.occupancy}
          value="88.9%"
          alert={{ label: 'Critical below 90%', level: 'critical' }}
          delta={{ value: '−2.4 pp', direction: 'down', good: false }}
          comparison="vs Nov 2026"
          loading
        />
      </div>
    </div>
  ),
};

const noiTrend = [1.38, 1.41, 1.36, 1.44, 1.47, 1.45, 1.5, 1.52, 1.49, 1.55, 1.53, 1.58];

function Setting({ name, note, children }: { name: string; note: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-l">
      <div className="flex flex-col gap-xs">
        <h3 className="text-h5 text-on-surface">{name}</h3>
        <p className="text-body-s text-on-surface-muted">{note}</p>
      </div>
      {children}
    </div>
  );
}

/** The settings of a KPI card: classic content, plus trend, target, or both. */
export const Settings: Story = {
  render: () => (
    <div className="grid grid-cols-4 gap-xxl">
      <Setting name="Classic" note="Label with info, value, change.">
        <KpiCard
          label="Net operating income"
          info={kpiInfo.noi}
          value="$1.58M"
          unit="Dec"
          delta={{ value: '+5.3%', direction: 'up', good: true }}
          comparison="vs budget"
        />
      </Setting>
      <Setting name="With Trend" note="Classic plus a 12-month sparkline.">
        <KpiCard
          label="Net operating income"
          info={kpiInfo.noi}
          value="$1.58M"
          unit="Dec"
          delta={{ value: '+5.3%', direction: 'up', good: true }}
          comparison="vs budget"
          trend={noiTrend}
        />
      </Setting>
      <Setting name="With Target" note="Classic plus a meter towards the target or budget.">
        <KpiCard
          label="Net operating income"
          info={kpiInfo.noi}
          value="$1.58M"
          unit="Dec"
          delta={{ value: '+5.3%', direction: 'up', good: true }}
          comparison="vs budget"
          target={{ label: '105% of $1.50M budget', progress: 1 }}
        />
      </Setting>
      <Setting name="With Trend and Target" note="Both settings on.">
        <KpiCard
          label="Net operating income"
          info={kpiInfo.noi}
          value="$1.58M"
          unit="Dec"
          delta={{ value: '+5.3%', direction: 'up', good: true }}
          comparison="vs budget"
          trend={noiTrend}
          target={{ label: '105% of $1.50M budget', progress: 1 }}
        />
      </Setting>
    </div>
  ),
};

/** A row of portfolio KPIs, each with its own settings. Cards in a row stretch to the tallest. */
export const KpiRow: Story = {
  name: 'KPI Row',
  render: () => (
    <div className="grid grid-cols-4 gap-xxl">
      <KpiCard
        label="Occupancy"
        info={kpiInfo.occupancy}
        value="94.6%"
        delta={{ value: '+1.2 pp', direction: 'up', good: true }}
        comparison="vs Dec 2025"
        trend={[92.1, 92.4, 92.2, 92.9, 93.3, 93.1, 93.6, 93.8, 94.0, 94.1, 94.4, 94.6]}
        target={{ label: 'Target 95%', progress: 94.6 / 95 }}
      />
      <KpiCard
        label="Gross rental income"
        info={kpiInfo.gri}
        value="$21.6M"
        delta={{ value: '+2.1%', direction: 'up', good: true }}
        comparison="vs 2025"
        trend={[20.9, 21.0, 21.0, 21.1, 21.2, 21.2, 21.3, 21.4, 21.4, 21.5, 21.5, 21.6]}
      />
      <KpiCard
        label="WALT"
        info={kpiInfo.walt}
        value="7.0"
        unit="months"
        delta={{ value: '−0.4 mos', direction: 'down', good: false }}
        comparison="vs Dec 2025"
      />
      <KpiCard
        label="Rent collected"
        info={kpiInfo.collected}
        value="96.8%"
        delta={{ value: '−0.6 pp', direction: 'down', good: false }}
        comparison="vs last month"
        target={{ label: 'Target 98%', progress: 96.8 / 98 }}
      />
      <KpiCard
        label="Rent arrears"
        info={kpiInfo.arrears}
        value="$412K"
        delta={{ value: '+8.5%', direction: 'up', good: false }}
        comparison="vs last month"
      />
      <KpiCard
        label="Rent per unit"
        info={kpiInfo.rentUnit}
        value="$1,842"
        unit="/ month"
        delta={{ value: '0.0%', direction: 'flat' }}
        comparison="vs last quarter"
      />
      <KpiCard
        label="Operating expenses"
        info={kpiInfo.opex}
        value="$4.19M"
        delta={{ value: '+4.0%', direction: 'up', good: false }}
        comparison="vs budget"
      />
      <KpiCard
        label="Cap rate"
        info={kpiInfo.capRate}
        value="5.4%"
        delta={{ value: '+0.2 pp', direction: 'up', good: false }}
        comparison="vs last valuation"
      />
    </div>
  ),
};

/** Loading new values, after a filter change: label, info and labels stay, skeletons stand in for the values. */
export const Loading: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-xxl">
      <KpiCard
        loading
        label="Net operating income"
        info={kpiInfo.noi}
        value="$17.6M"
        delta={{ value: '+3.4%', direction: 'up', good: true }}
        comparison="vs budget"
      />
      <KpiCard
        loading
        label="Occupancy"
        info={kpiInfo.occupancy}
        value="94.6%"
        delta={{ value: '+1.2 pp', direction: 'up', good: true }}
        comparison="vs Dec 2025"
        trend={[92.1, 92.4, 92.2, 92.9, 93.3, 93.1, 93.6, 93.8, 94.0, 94.1, 94.4, 94.6]}
        target={{ label: 'Target 95%', progress: 94.6 / 95 }}
      />
    </div>
  ),
};
