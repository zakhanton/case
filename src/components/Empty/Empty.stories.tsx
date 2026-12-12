import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Container } from '../Container';
import { PanelHeader, PopupHeader } from '../Header';
import { Icon } from '../Icon';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../Table';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  emptySizes,
  type EmptySize,
} from './Empty';
import spec from './Empty.spec.md?raw';

/** The common case: icon tile, title, description, main and second button. */
function NoProperties({ size = 'm', outline = false }: { size?: EmptySize; outline?: boolean }) {
  const s = size === 'm' ? 'm' : 's';
  return (
    <Empty size={size} outline={outline}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="home" size={size === 'm' ? 24 : 16} />
        </EmptyMedia>
        <EmptyTitle>No Properties Yet</EmptyTitle>
        <EmptyDescription>Add your first property to track its leases, occupancy and rent roll.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size={s} variant="primary" leadingIcon="add-round">
          Add Property
        </Button>
        <Button size={s} variant="outline" leadingIcon="upload">
          Import From File
        </Button>
      </EmptyContent>
    </Empty>
  );
}

const meta = {
  title: 'Components/Empty',
  component: Empty,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { size: 'm', outline: true },
  argTypes: {
    size: { control: 'inline-radio', options: emptySizes },
    outline: { control: 'boolean' },
  },
  render: (args) => (
    <div className="flex w-width40">
      <NoProperties size={args.size} outline={args.outline} />
    </div>
  ),
} satisfies Meta<typeof Empty>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Sizes `m` (pages, tables, modals, drawers) and `s` (popups, dropdowns, small cards). */
export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <div className="flex w-width30">
        <NoProperties size="m" outline />
      </div>
      <div className="flex w-width23">
        <NoProperties size="s" outline />
      </div>
    </div>
  ),
};

/** Media: icon tile, avatar, or none. */
export const Media: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <div className="flex w-width23">
        <Empty outline>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="file" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Documents</EmptyTitle>
            <EmptyDescription>Leases and invoices you upload appear here.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
      <div className="flex w-width23">
        <Empty outline>
          <EmptyHeader>
            <EmptyMedia>
              <Avatar name="Anna Park" />
            </EmptyMedia>
            <EmptyTitle>No Tasks Assigned</EmptyTitle>
            <EmptyDescription>Anna Park has no open tasks for this portfolio.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" leadingIcon="add-round">
              Assign Task
            </Button>
          </EmptyContent>
        </Empty>
      </div>
      <div className="flex w-width23">
        <Empty outline>
          <EmptyHeader>
            <EmptyTitle>No Reports for 2026</EmptyTitle>
            <EmptyDescription>Quarterly reports appear here once the first quarter closes.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </div>
  ),
};

/** One `primary` button, two buttons, a `ghost` text link under them, or a link in the description. */
export const Actions: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <div className="flex w-width30">
        <Empty outline>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="user-add" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Tenants</EmptyTitle>
            <EmptyDescription>Invite tenants so they can pay rent and send requests online.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="primary" leadingIcon="add-round">
              Invite Tenants
            </Button>
          </EmptyContent>
        </Empty>
      </div>
      <div className="flex w-width30">
        <Empty outline>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="chart" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Dashboards</EmptyTitle>
            <EmptyDescription>Build a dashboard from your portfolio data, or start from a template.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="primary" leadingIcon="add-round">
              Create Dashboard
            </Button>
            <Button variant="outline">Use Template</Button>
            <Button variant="ghost" trailingIcon="expand-right">
              Learn More
            </Button>
          </EmptyContent>
        </Empty>
      </div>
      <div className="flex w-width30">
        <Empty outline>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="folder" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Files Shared</EmptyTitle>
            <EmptyDescription>
              Files your property managers share appear here. <a href="#">How sharing works</a>
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </div>
  ),
};

/** Empty table (no search results): header row stays, one row with one cell across all columns. */
export const InTable: Story = {
  render: () => (
    <div className="flex w-width40">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Property</TableHead>
            <TableHead>City</TableHead>
            <TableHead align="right">Units</TableHead>
            <TableHead align="right">Occupancy</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell colSpan={4}>
              <Empty role="status">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Icon name="search" size={24} />
                  </EmptyMedia>
                  <EmptyTitle>No Results Found</EmptyTitle>
                  <EmptyDescription>No properties match “Lakewood” in Denver, CO. Try another name or city.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="outline" leadingIcon="refresh">
                    Clear Filters
                  </Button>
                </EmptyContent>
              </Empty>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>
  ),
};

/** The only content of a container body: size `s` in a popup, `m` in a drawer. */
export const InContainers: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Container variant="popup" size="s" header={<PopupHeader title="Notifications" />}>
        <Empty size="s">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="bell" />
            </EmptyMedia>
            <EmptyTitle>All Caught Up</EmptyTitle>
            <EmptyDescription>New lease, payment and task updates appear here.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </Container>
      <Container
        variant="drawer"
        inline
        header={<PanelHeader title="Maintenance Requests" subtitle="Harbor View, unit 204" onClose={() => {}} />}
      >
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="notebook" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Open Requests</EmptyTitle>
            <EmptyDescription>Requests the tenant sends from the portal show up here.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="primary" leadingIcon="add-round">
              New Request
            </Button>
          </EmptyContent>
        </Empty>
      </Container>
    </div>
  ),
};
