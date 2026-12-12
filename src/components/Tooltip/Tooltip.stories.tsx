import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button, IconButton } from '../Button';
import { Badge } from '../Badge';
import { Tooltip, tooltipPlacements } from './Tooltip';
import spec from './Tooltip.spec.md?raw';

/** Room around the trigger, so the tooltip has space on every side. */
function Stage({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-center gap-xxxl px-16 py-48">{children}</div>;
}

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    content: 'Edit asset',
    placement: 'top',
    delay: 300,
    children: <IconButton icon="edit-alt" label="Edit asset" />,
  },
  argTypes: {
    placement: { control: 'inline-radio', options: tooltipPlacements },
    content: { control: 'text' },
    title: { control: 'text' },
    delay: { control: { type: 'number', min: 0, step: 100 } },
    open: { control: 'boolean' },
    children: { control: false },
    actions: { control: false },
  },
  render: (args) => (
    <Stage>
      <Tooltip {...args} />
    </Stage>
  ),
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hover or focus the icon button: a one-line tooltip, as wide as its text. */
export const Default: Story = {};

/** Body only, always open: one line fits its content. */
export const BodyOnly: Story = {
  args: { open: true },
};

/** `placement`: `top` (default), `bottom`, `left`, `right`. The pointer always faces the trigger. */
export const Placements: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-x-48 gap-y-24 p-24">
      {tooltipPlacements.map((placement) => (
        <div key={placement} className="flex justify-center">
          <Tooltip open placement={placement} content={`Tooltip on the ${placement}`}>
            <IconButton icon="setting-line" label="Settings" />
          </Tooltip>
        </div>
      ))}
    </div>
  ),
};

/** The usual case: a toolbar of icon buttons, each with its tooltip on hover. */
export const IconButtons: Story = {
  render: () => (
    <Stage>
      <div className="flex gap-l">
        <Tooltip content="Edit asset">
          <IconButton icon="edit-alt" label="Edit asset" />
        </Tooltip>
        <Tooltip content="Refresh data">
          <IconButton icon="refresh" label="Refresh data" />
        </Tooltip>
        <Tooltip content="Notifications">
          <IconButton icon="bell" label="Notifications" dot />
        </Tooltip>
        <Tooltip content="Delete asset">
          <IconButton icon="trash" label="Delete asset" />
        </Tooltip>
      </div>
    </Stage>
  ),
};

/** Extra info about an element on the page: long text wraps at `width30` (480px). */
export const LongText: Story = {
  args: {
    open: true,
    placement: 'bottom',
    content:
      'Occupancy is the share of leasable area under signed leases on the report date. Units with a notice of termination still count until the lease end date.',
    children: <Badge variant="secondary" label="Occupancy 94%" />,
  },
};

/** Optional header with a title (`h5`, Title Case) above the body. */
export const WithHeader: Story = {
  args: {
    open: true,
    title: 'Net Operating Income',
    content: 'Rental income minus operating expenses, before debt service and capital expenditure.',
    children: <IconButton icon="chart" label="Net operating income" />,
  },
};

/** Optional footer with size `s` `primary` buttons, right aligned. A footer button closes the tooltip. */
export const WithFooter: Story = {
  args: {
    open: true,
    content: 'Rent roll for Riverside Plaza was updated 2 hours ago.',
    actions: (
      <Button variant="primary" size="s">
        View Changes
      </Button>
    ),
    children: <IconButton icon="table" label="Rent roll" />,
  },
};

/** Header, body and footer together. */
export const WithHeaderAndFooter: Story = {
  args: {
    open: true,
    title: 'Lease Expiry',
    content: 'Lease for Unit 204 ends in 30 days and has no renewal or termination notice yet.',
    actions: (
      <>
        <Button variant="primary" size="s">
          Dismiss
        </Button>
        <Button variant="primary" size="s">
          Open Lease
        </Button>
      </>
    ),
    children: <IconButton icon="bell" label="Lease alerts" dot />,
  },
};

const longBody = Array.from({ length: 14 }, (_, i) => (
  <p key={i} className="mb-l last:mb-0">
    Section {i + 1}: service charges are split by leasable area unless the lease sets a fixed share. Caps and
    exclusions follow the lease schedule.
  </p>
));

/** Large content: the body scrolls past `height40` (640px) while the header and footer stay. Shades on the top and bottom edges show there is more content under the scroll. */
export const ScrollingBody: Story = {
  args: {
    open: true,
    placement: 'right',
    title: 'Service Charge Rules',
    content: longBody,
    actions: (
      <Button variant="primary" size="s">
        Got It
      </Button>
    ),
    children: <IconButton icon="setting-line" label="Service charge rules" />,
  },
  render: (args) => (
    <div className="flex min-h-height50 items-center p-16">
      <Tooltip {...args} />
    </div>
  ),
};

function Highlight() {
  const [open, setOpen] = useState(true);
  return (
    <Stage>
      <div className="flex flex-col items-center gap-xxl">
        <Tooltip
          open={open}
          onOpenChange={setOpen}
          placement="bottom"
          title="New: Export to Excel"
          content="Download the whole portfolio report as a spreadsheet."
          actions={
            <Button variant="primary" size="s">
              Got It
            </Button>
          }
        >
          <Button variant="outline">Export Report</Button>
        </Tooltip>
        {!open && (
          <Button variant="ghost" size="s" onClick={() => setOpen(true)}>
            Show Again
          </Button>
        )}
      </div>
    </Stage>
  );
}

/** Opens by itself (controlled `open`) to highlight something new or important; "Got It" closes it. */
export const AutoHighlight: Story = {
  render: () => <Highlight />,
};

/** `disabled`: no tooltip; the trigger keeps working. */
export const Disabled: Story = {
  args: { disabled: true },
};

/** `portal`: inside a scrolling list the tooltip is not clipped by the list's edge. Hover the icon buttons. */
export const Portal: Story = {
  render: () => (
    <div className="flex h-height40 items-center p-xxl">
      <div className="flex max-h-height40 flex-col gap-s overflow-y-auto rounded-md border border-line p-s">
        {(
          [
            ['search', 'Search'],
            ['bell', 'Notifications'],
            ['setting-line', 'Settings'],
            ['refresh', 'Refresh data'],
          ] as const
        ).map(([icon, label]) => (
          <Tooltip key={icon} portal placement="right" content={label}>
            <IconButton icon={icon} label={label} variant="ghost" />
          </Tooltip>
        ))}
      </div>
    </div>
  ),
};
