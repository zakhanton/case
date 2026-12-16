import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { PortalNavigation } from '../../docs/examples/navigation';
import {
  AsOfDate,
  ChartWidget,
  HeaderPeriod,
  StatementWidget,
  ToolbarPeriod,
  kpiInfo,
  sampleCharts,
} from '../../docs/examples/realEstate';
import { Badge } from '../../components/Badge';
import { Button, IconButton } from '../../components/Button';
import { PageHeader } from '../../components/Header';
import { KpiCard } from '../../components/KpiCard';
import { AppShell } from './AppShell';
import spec from './AppShell.spec.md?raw';

const header = (
  <PageHeader
    title="Portfolio Overview"
    badges={<Badge variant="outline" leadingIcon="star" label="Favorite" onClick={() => {}} />}
    actions={
      <>
        <Button leadingIcon="download">Export Report</Button>
        <IconButton icon="meatballs-menu" label="More" variant="outline" size="m" />
      </>
    }
  />
);

const dashboard = (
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
    <ChartWidget className="col-span-2" title="Net Operating Income" toolbar={<ToolbarPeriod />} chart={sampleCharts.noi} />
    <ChartWidget title="Rent by Use Type" toolbar={<AsOfDate />} chart={{ ...sampleCharts.rentByUse, size: 's' }} />
    <ChartWidget title="Lease Expiry Profile" toolbar={<AsOfDate />} chart={sampleCharts.leaseExpiry} />
    <ChartWidget title="Operating Expenses" toolbar={<HeaderPeriod align="start" />} chart={sampleCharts.opex} />
    <ChartWidget title="Rent Arrears by Age" toolbar={<AsOfDate defaultValue="month-end" />} chart={sampleCharts.arrears} />
    <StatementWidget className="col-span-3" />
  </div>
);

/** Shows where the content area ends: a muted block filling it. */
const placeholder = <div className="h-full min-h-height40 rounded-xl bg-surface-muted" />;

const meta = {
  title: 'Templates/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
  args: { navigation: null },
  render: () => (
    <div className="h-height50">
      <AppShell navigation={<PortalNavigation />} header={header}>
        {dashboard}
      </AppShell>
    </div>
  ),
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A dashboard page: menu, page header, and widgets in the content area. Scroll the content: the header and menu stay. */
export const Default: Story = {};

/** The same page with the menu collapsed: the content area grows, its insets stay. */
export const CollapsedNavigation: Story = {
  render: () => (
    <div className="h-height50">
      <AppShell navigation={<PortalNavigation defaultCollapsed />} header={header}>
        {dashboard}
      </AppShell>
    </div>
  ),
};

/** Loading: the content area shows `Skeleton`s shaped like the dashboard, inside real `Widget` frames. The menu and page header are already there. */
export const Loading: Story = {
  render: () => (
    <div className="h-height50">
      <AppShell navigation={<PortalNavigation />} header={header} loading>
        {dashboard}
      </AppShell>
    </div>
  ),
};

/** A detail page: page header with the back button. */
export const DetailPage: Story = {
  render: () => (
    <div className="h-height50">
      <AppShell
        navigation={<PortalNavigation />}
        header={
          <PageHeader
            title="Harbor View"
            backTitle="Properties"
            onBack={() => {}}
            badges={<Badge variant="success-muted" label="Leased" />}
            actions={<Button variant="primary" leadingIcon="add-round">Add Lease</Button>}
          />
        }
      >
        {placeholder}
      </AppShell>
    </div>
  ),
};

/** The content area alone (muted block): it starts right under the page header and is inset `xxl` left, right and bottom, matching the header's `px-xxl`. */
export const ContentArea: Story = {
  render: () => (
    <div className="h-height50">
      <AppShell navigation={<PortalNavigation />} header={<PageHeader title="Portfolio Overview" />}>
        {placeholder}
      </AppShell>
    </div>
  ),
};
