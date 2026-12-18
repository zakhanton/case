import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Item, ItemContent, ItemGroup, ItemTitle } from '../Item';
import { FloatingFooter, type FloatingFooterAction } from './FloatingFooter';
import { ModalFooter } from './ModalFooter';
import spec from './Footer.spec.md?raw';

/** Stand-in for a page body or container body: the floating footer sits over it. */
function Body({ children, className = 'w-width40' }: { children?: ReactNode; className?: string }) {
  return (
    <div className={clsx('relative h-72 max-w-full overflow-hidden rounded-xl bg-surface-muted', className)}>{children}</div>
  );
}

const meta = {
  title: 'Components/Footer',
  component: FloatingFooter,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    count: 3,
    actions: (
      <>
        <Button variant="primary">Move</Button>
        <Button variant="primary">Export</Button>
      </>
    ),
  },
  argTypes: {
    more: { control: false },
    count: { control: { type: 'number', min: 0 } },
    actions: { control: false },
    collapsibleActions: { control: false },
  },
  render: (args) => (
    <Body>
      <FloatingFooter {...args} />
    </Body>
  ),
} satisfies Meta<typeof FloatingFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Floating footer over a body: count badge, primary actions, close button. Set `count` to 0 to hide it. */
export const Default: Story = {};

/** Rows for the "More" popup: size `s` button items. */
function MoreList({ items }: { items: string[] }) {
  return (
    <ItemGroup>
      {items.map((item) => (
        <Item key={item} as="button">
          <ItemContent>
            <ItemTitle>{item}</ItemTitle>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}

/** More than 3 actions: the rest go behind a "More" icon button that opens a popup above it. Click it to open. */
export const MoreActions: Story = {
  args: {
    count: 12,
    actions: (
      <>
        <Button variant="primary">Move</Button>
        <Button variant="primary">Export</Button>
        <Button variant="primary">Assign</Button>
      </>
    ),
    more: <MoreList items={['Duplicate', 'Archive', 'Change Status']} />,
  },
};

const rawDataActions: FloatingFooterAction[] = [
  { label: 'Exclude Globally', itemLabel: 'Exclude globally' },
  { label: 'Negative Row', itemLabel: 'Negative row' },
  { label: 'Positive Row', itemLabel: 'Positive row' },
  { label: 'Reset' },
];

/**
 * Collapsible actions (`collapsibleActions`), an exception to the 3-action rule (raw data): on a wide page every
 * action is a button. Make the body narrower and the last ones move into More one by one; the footer stays one line.
 */
export const CollapsibleActions: Story = {
  args: { count: 2, countLabel: '2 rows selected', actions: undefined, collapsibleActions: rawDataActions },
  render: (args) => (
    <Body className="w-full">
      <FloatingFooter {...args} />
    </Body>
  ),
};

/** Collapsible actions on a phone (384px): the buttons that don't fit are in More; no second line. */
export const CollapsibleActionsNarrow: Story = {
  args: { count: 2, countLabel: '2 rows selected', actions: undefined, collapsibleActions: rawDataActions },
  render: (args) => (
    <Body className="w-96">
      <FloatingFooter {...args} />
    </Body>
  ),
};

/**
 * Narrow (a phone, 384px): the pill would not fit, so it stacks into a full-width card: the count and a small
 * close button on top, the actions sharing the line below.
 */
export const Narrow: Story = {
  args: {
    count: 3,
    countLabel: '3 units selected',
    actions: (
      <>
        <Button variant="primary" leadingIcon="edit-alt">
          Edit Unit Type
        </Button>
        <Button variant="primary" leadingIcon="download">
          Export
        </Button>
      </>
    ),
  },
  render: (args) => (
    <div className="w-96 max-w-full">
      <Body>
        <FloatingFooter {...args} />
      </Body>
    </div>
  ),
};

/** `success` and `danger` actions, only when explicitly asked for. */
export const SuccessAndDanger: Story = {
  args: {
    count: 2,
    actions: (
      <>
        <Button variant="primary">Export</Button>
        <Button variant="success">Approve</Button>
        <Button variant="danger">Delete</Button>
      </>
    ),
  },
};

const units = ['Unit 101', 'Unit 102', 'Unit 103', 'Unit 104', 'Unit 105'];

function SelectionDemo() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <div className="relative h-72 w-width40 overflow-hidden rounded-xl bg-surface">
      <div className="flex flex-col gap-l p-xxl">
        {units.map((unit) => (
          <Checkbox
            key={unit}
            title={unit}
            checked={selected.includes(unit)}
            onChange={(e) =>
              setSelected((s) => (e.target.checked ? [...s, unit] : s.filter((u) => u !== unit)))
            }
          />
        ))}
      </div>
      <FloatingFooter
        count={selected.length}
        onClose={() => setSelected([])}
        actions={
          <>
            <Button variant="primary">Move</Button>
            <Button variant="primary">Export</Button>
          </>
        }
      />
    </div>
  );
}

/** Select items to show the footer; the close button clears the selection and hides it. */
export const Selection: Story = {
  render: () => <SelectionDemo />,
};

/** Modal footers: success, danger, primary, and an extra outline button before the main one. */
export const ModalFooters: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xxl bg-surface-muted p-xxl">
      <ModalFooter onCancel={() => {}} actions={<Button variant="success">Save</Button>} />
      <ModalFooter onCancel={() => {}} actions={<Button variant="danger">Delete</Button>} />
      <ModalFooter onCancel={() => {}} actions={<Button variant="primary">Continue</Button>} />
      <ModalFooter
        onCancel={() => {}}
        actions={
          <>
            <Button>Save Draft</Button>
            <Button variant="success">Publish</Button>
          </>
        }
      />
    </div>
  ),
};
