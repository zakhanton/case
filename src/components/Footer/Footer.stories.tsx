import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Container } from '../Container';
import { PopupHeader } from '../Header';
import { Item, ItemContent, ItemGroup, ItemTitle } from '../Item';
import { FloatingFooter, type FloatingFooterAction } from './FloatingFooter';
import { ModalFooter } from './ModalFooter';
import { PopupFooter } from './PopupFooter';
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
    actions: [{ label: 'Move' }, { label: 'Export' }],
  },
  argTypes: {
    more: { control: false },
    count: { control: { type: 'number', min: 0 } },
    actions: { control: false },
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

/** Disabled: an action and the close button that have nothing to do (an applied selection) keep the footer's background. */
export const DisabledActions: Story = {
  name: 'Disabled Actions',
  args: {
    countLabel: '3',
    actions: [{ label: 'Apply', disabled: true }, { label: 'Save as Filter' }, { label: 'Save as Segment' }],
    closeLabel: 'Discard Changes',
    closeDisabled: true,
  },
};

/** Rows for the "More" popup: button items, sentence case. */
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

/** Actions that always live behind the "More" icon button (`more`), after the buttons. Click it to open. */
export const MoreActions: Story = {
  args: {
    count: 12,
    actions: [{ label: 'Move' }, { label: 'Export' }, { label: 'Assign' }],
    more: <MoreList items={['Duplicate', 'Archive', 'Change status']} />,
  },
};

const rawDataActions: FloatingFooterAction[] = [
  { label: 'Exclude Globally', itemLabel: 'Exclude globally' },
  { label: 'Negative Row', itemLabel: 'Negative row' },
  { label: 'Positive Row', itemLabel: 'Positive row' },
  { label: 'Reset' },
];

/**
 * By width: on a wide page every action is a button (here the raw data footer's 4, where all are specified to show).
 * Make the window narrower and the last ones move into More one by one; the footer stays one line.
 */
export const CollapsingActions: Story = {
  args: { count: 2, countLabel: '2 rows selected', actions: rawDataActions },
  render: (args) => (
    <Body className="w-full">
      <FloatingFooter {...args} />
    </Body>
  ),
};

/** Narrow (a phone, 384px): the buttons that don't fit are items in More, with their icons. Never a second line. */
export const Narrow: Story = {
  args: {
    count: 3,
    countLabel: '3 units selected',
    actions: [
      { label: 'Edit Unit Type', itemLabel: 'Edit unit type', icon: 'edit-alt' },
      { label: 'Export', icon: 'download' },
    ],
  },
  render: (args) => (
    <Body className="w-96">
      <FloatingFooter {...args} />
    </Body>
  ),
};

/** `success` and `danger` actions, only when explicitly asked for. */
export const SuccessAndDanger: Story = {
  args: {
    count: 2,
    actions: [{ label: 'Export' }, { label: 'Approve', variant: 'success' }, { label: 'Delete', variant: 'danger' }],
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
        actions={[{ label: 'Move' }, { label: 'Export' }]}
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

/** Popup footer: one full-width primary button under the list, always visible. */
export const PopupFooters: Story = {
  name: 'Popup Footer',
  render: () => (
    <Container
      variant="popup"
      size="m"
      header={<PopupHeader title="Object Filters" />}
      footer={
        <PopupFooter>
          <Button variant="primary" fullWidth>
            More Filters
          </Button>
        </PopupFooter>
      }
    >
      <ItemGroup variant="single">
        {['State', 'City', 'Class'].map((name) => (
          <Item key={name} as="button">
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </Container>
  ),
};
