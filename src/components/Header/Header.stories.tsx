import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Badge } from '../Badge';
import { Button, IconButton } from '../Button';
import { PageHeader } from './PageHeader';
import { PanelHeader } from './PanelHeader';
import { PopupHeader } from './PopupHeader';
import spec from './Header.spec.md?raw';

const meta = {
  title: 'Components/Header',
  component: PageHeader,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { title: 'Portfolio Overview' },
  argTypes: {
    onBack: { control: false },
    badges: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Page header with a title only. */
export const Default: Story = {};

const pageActions = (
  <>
    <Button leadingIcon="download">Export Report</Button>
    <Button variant="primary" leadingIcon="add-round">
      Add Lease
    </Button>
  </>
);

/** Back button, two text layers (previous page, current page), badges and actions. */
export const PageWithBack: Story = {
  args: {
    title: 'Harbor View',
    backTitle: 'Properties',
    onBack: () => {},
    badges: (
      <>
        <Badge variant="success-muted" label="Leased" />
        <Badge variant="outline" leadingIcon="star" label="Favorite" onClick={() => {}} />
      </>
    ),
    actions: pageActions,
  },
};

/**
 * Every part on its own: title only, back without a previous page name, two text layers without a back button
 * (the section the page belongs to, then the page), a title control, badges only, actions only.
 */
export const PageParts: Story = {
  render: () => (
    <div className="flex flex-col gap-xxl bg-surface-muted p-xxl">
      <PageHeader title="Portfolio Overview" />
      <PageHeader title="Harbor View" onBack={() => {}} />
      <PageHeader title="Units" backTitle="Mapping" />
      <PageHeader
        title="Internal · 2027"
        backTitle="Operational Budgets"
        titleAction={<IconButton icon="expand-down" label="Change Stage and Year" variant="ghost" size="s" />}
      />
      <PageHeader title="Leases" badges={<Badge variant="warning-muted" label="3 expiring" />} />
      <PageHeader title="Reports" actions={pageActions} />
    </div>
  ),
};

/** No more than 3 action buttons; more actions go behind the "More" icon button. */
export const PageWithMoreActions: Story = {
  args: {
    title: 'Harbor View',
    backTitle: 'Properties',
    onBack: () => {},
    actions: (
      <>
        <Button leadingIcon="edit-alt">Edit Property</Button>
        <Button leadingIcon="download">Export Report</Button>
        <Button variant="primary" leadingIcon="add-round">
          Add Lease
        </Button>
        <IconButton icon="meatballs-menu" label="More Actions" />
      </>
    ),
  },
};

/** Long titles are cut with an ellipsis. */
export const PageLongTitle: Story = {
  render: () => (
    <div className="w-width40">
      <PageHeader
        title="Riverside Lofts Quarterly Asset Management Report"
        backTitle="Reports"
        onBack={() => {}}
        actions={<Button>Share Report</Button>}
      />
    </div>
  ),
};

/**
 * Narrow (phone): under `sm` (640px) of its own width the page header stacks. The first line holds the back button
 * and the title, with the list or previous page name as a small line above it; badges and actions move to a second
 * line (badges left, actions right). In an `AppShell` on a narrow screen a menu button comes first.
 */
export const PageNarrow: Story = {
  render: () => (
    <div className="flex w-96 max-w-full flex-col gap-xxl bg-surface-muted p-xxl">
      <PageHeader
        title="Harbor View"
        backTitle="Properties"
        onBack={() => {}}
        badges={<Badge variant="success-muted" label="Leased" />}
        actions={pageActions}
      />
      <PageHeader
        title="Internal · 2027"
        backTitle="Operational Budgets"
        titleAction={<IconButton icon="expand-down" label="Change Stage and Year" variant="ghost" size="s" />}
        badges={
          <>
            <Badge variant="outline" interactive={false} leadingIcon="table" label="22 of 22" />
            <Badge variant="secondary" interactive={false} label="27% published" />
          </>
        }
        actions={<IconButton icon="meatballs-menu" label="More Actions" variant="outline" size="m" />}
      />
      <PageHeader title="Portfolio Overview" />
    </div>
  ),
};

/** Modal and drawer header: title only (height3) and title with subtitle (height4). */
export const Panel: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xxl bg-surface-muted p-xxl">
      <div className="bg-surface">
        <PanelHeader title="Delete Property" onClose={() => {}} />
      </div>
      <div className="bg-surface">
        <PanelHeader title="Report Settings" subtitle="Applies to every report of this portfolio" onClose={() => {}} />
      </div>
    </div>
  ),
};

/** An optional icon button before the close button. */
export const PanelWithAction: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xxl bg-surface-muted p-xxl">
      <div className="bg-surface">
        <PanelHeader
          title="Harbor View"
          subtitle="12 units, 3 leases expiring"
          onClose={() => {}}
          action={<IconButton size="s" variant="ghost" icon="edit-alt" label="Edit Property" />}
        />
      </div>
    </div>
  ),
};

/** Header stroke: off by default, added only when explicitly specified with `divider`. */
export const WithDivider: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xxl bg-surface-muted p-xxl">
      <div className="bg-surface">
        <PanelHeader title="Report Settings" onClose={() => {}} divider />
      </div>
      <PopupHeader title="Notifications" divider />
    </div>
  ),
};

/** Popup and dropdown header: title only, and with xs ghost icon buttons. */
export const Popup: Story = {
  render: () => (
    <div className="flex w-width23 flex-col gap-xxl bg-surface-muted p-xxl">
      <PopupHeader title="Notifications" />
      <PopupHeader
        title="Notifications"
        actions={
          <>
            <IconButton size="s" variant="ghost" icon="refresh" label="Refresh" />
            <IconButton size="s" variant="ghost" icon="setting-line" label="Notification Settings" />
          </>
        }
      />
    </div>
  ),
};
