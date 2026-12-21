import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { templateFrame } from '../../docs/templateFrame';
import { deviceFrame } from '../../docs/deviceFrame';
import { PortalNavigation } from '../../docs/examples/navigation';
import { DemoConversation, people } from '../../docs/examples/thread';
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
import { MessageInput } from '../../components/MessageInput';
import { ThreadPanel } from '../../components/ThreadPanel';
import { DashboardGrid, DashboardItem, DashboardRow } from '../DashboardPage';
import { AppShell } from './AppShell';
import spec from './AppShell.spec.md?raw';

const header = (
  <PageHeader
    title="Portfolio Overview"
    badges={<IconButton icon="star" label="Add to Favorites" variant="ghost" size="s" />}
    actions={
      <>
        <Button leadingIcon="download">Export Report</Button>
        <IconButton icon="meatballs-menu" label="More" variant="outline" size="m" />
      </>
    }
  />
);

/** Dashboard content: the `DashboardPage` grid, so it follows the content area width (1 to 3 columns). */
const dashboard = (
  <DashboardGrid>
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
      />
      <KpiCard
        label="Rent arrears"
        info={kpiInfo.arrears}
        date={<AsOfDate align="end" />}
        value="€412K"
        delta={{ value: '+8.5%', direction: 'up', good: false }}
        comparison="vs last month"
      />
    </DashboardRow>
    <DashboardRow>
      <DashboardItem width="two-thirds">
        <ChartWidget title="Net Operating Income" toolbar={<ToolbarPeriod />} chart={sampleCharts.noi} />
      </DashboardItem>
      <ChartWidget title="Rent by Use Type" toolbar={<AsOfDate />} chart={{ ...sampleCharts.rentByUse, size: 's' }} />
    </DashboardRow>
    <DashboardRow>
      <ChartWidget title="Lease Expiry Profile" toolbar={<AsOfDate />} chart={sampleCharts.leaseExpiry} />
      <ChartWidget title="Operating Expenses" toolbar={<HeaderPeriod align="start" />} chart={sampleCharts.opex} />
      <ChartWidget title="Rent Arrears by Age" toolbar={<AsOfDate defaultValue="month-end" />} chart={sampleCharts.arrears} />
    </DashboardRow>
    <DashboardRow>
      <StatementWidget />
    </DashboardRow>
  </DashboardGrid>
);

/** Shows where the content area ends: a muted block filling it. */
const placeholder = <div className="h-full min-h-height40 rounded-xl bg-surface-muted" />;

const meta = {
  title: 'Templates/AppShell',
  component: AppShell,
  decorators: [templateFrame],
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
  args: { navigation: null },
  render: () => (
    <AppShell navigation={<PortalNavigation />} header={header}>
      {dashboard}
    </AppShell>
  ),
} satisfies Meta<typeof AppShell>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A dashboard page: menu, page header, and widgets in the content area. Scroll the content: the header and menu stay. */
export const Default: Story = {};

/** The same page with the menu collapsed: the content area grows, its insets stay. */
export const CollapsedNavigation: Story = {
  render: () => (
    <AppShell navigation={<PortalNavigation defaultCollapsed />} header={header}>
      {dashboard}
    </AppShell>
  ),
};

/** Loading: the content area shows `Skeleton`s shaped like the dashboard, inside real `Widget` frames. The menu and page header are already there. */
export const Loading: Story = {
  render: () => (
    <AppShell navigation={<PortalNavigation />} header={header} loading>
      {dashboard}
    </AppShell>
  ),
};

/** A detail page: page header with the back button. */
export const DetailPage: Story = {
  render: () => (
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
  ),
};

/** The page with a side panel that the Comments button opens and its close button closes. */
function PageWithPanel() {
  const [open, setOpen] = useState(true);
  return (
    <AppShell
      navigation={<PortalNavigation defaultCollapsed />}
      header={
        <PageHeader
          title="Portfolio Overview"
          actions={
            <Button leadingIcon="chat" counter={4} pressed={open} onClick={() => setOpen((o) => !o)}>
              Comments
            </Button>
          }
        />
      }
      panel={
        open && (
          <ThreadPanel
            inline
            title="Comments"
            subtitle="Portfolio Overview"
            onClose={() => setOpen(false)}
            input={<MessageInput people={people} onAttach={() => {}} />}
          >
            <DemoConversation />
          </ThreadPanel>
        )
      }
    >
      {dashboard}
    </AppShell>
  );
}

/**
 * Side panel (`panel`): an inline `ThreadPanel` at the right, full height, `xxl` from the edges. From `xl` (1280px)
 * the page column narrows for it (the header actions and the grid move left, nothing is covered); on a narrower page
 * it lies over the page with no backdrop.
 */
export const SidePanel: Story = {
  render: () => <PageWithPanel />,
};

/** The content area alone (muted block): it starts right under the page header and is inset `xxl` left, right and bottom, matching the header's `px-xxl`. */
export const ContentArea: Story = {
  render: () => (
    <AppShell navigation={<PortalNavigation />} header={<PageHeader title="Portfolio Overview" />}>
      {placeholder}
    </AppShell>
  ),
};

/**
 * Phone (384px): narrower than `lg`, so the menu leaves the page and a menu button takes the logo's place in the
 * page header. The header stacks: title on the first line, badges and actions on the second. The widgets take the
 * whole width, one under another.
 */
export const Mobile: Story = {
  decorators: [deviceFrame('phone')],
};

/**
 * Phone with the menu open: the drawer slides in over the page (`width20`, the logo and a close button on top) with
 * a backdrop; a tap on the backdrop, Escape, the close button or opening a page closes it.
 */
export const MobileMenuOpen: Story = {
  decorators: [deviceFrame('phone')],
  render: () => (
    <AppShell navigation={<PortalNavigation />} header={header} defaultMenuOpen>
      {dashboard}
    </AppShell>
  ),
};

/** Tablet in portrait (768px): still under `lg`, so the menu is a drawer and the content gets the whole width. The header fits on one line. */
export const Tablet: Story = {
  decorators: [deviceFrame('tablet')],
};
