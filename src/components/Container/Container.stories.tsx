import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button } from '../Button';
import { SelectInput } from '../Input';
import { Container, type ContainerSize } from './Container';
import spec from './Container.spec.md?raw';

/** Stand-in for the header and footer components, until they are specified. */
function Slot({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-height3 items-center bg-surface-muted px-xxl text-caption text-on-surface-muted">{children}</div>
  );
}

function Lines({ count, prefix = 'Item' }: { count: number; prefix?: string }) {
  return (
    <ul>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex h-height2 items-center px-l text-body-m text-on-surface">
          {prefix} {i + 1}
        </li>
      ))}
    </ul>
  );
}

const sizes: ContainerSize[] = ['s', 'm', 'l'];

const meta = {
  title: 'Components/Container',
  component: Container,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { variant: 'popup', size: 'm', inline: true, children: <Lines count={4} /> },
  argTypes: {
    variant: { control: 'inline-radio', options: ['popup', 'dropdown', 'modal', 'drawer'] },
    size: { control: 'inline-radio', options: sizes },
    children: { control: false },
    header: { control: false },
    footer: { control: false },
  },
} satisfies Meta<typeof Container>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Popup, default width (width23). Modal and drawer render in place here (`inline`). */
export const Default: Story = {};

/** Popup and dropdown widths: `s` width15, `m` width23 (default), `l` width30. */
export const PopupSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      {sizes.map((size) => (
        <Container key={size} size={size}>
          <Lines count={3} prefix={`Size ${size}`} />
        </Container>
      ))}
    </div>
  ),
};

/** A dropdown opens under the field that owns it, like the options of `SelectInput`. Click to open. */
export const Dropdown: Story = {
  render: () => (
    <div className="w-width23 pb-64">
      <SelectInput
        label="Property"
        placeholder="Select a property"
        options={['Harbor View', 'Maple Court', 'Riverside Lofts', 'Oak Plaza'].map((label) => ({ value: label, label }))}
      />
    </div>
  ),
};

/** Popups and dropdowns stop at 640px (max-h-height40); the body scrolls, header and footer stay. */
export const MaxHeight: Story = {
  render: () => (
    <Container header={<Slot>Header slot</Slot>} footer={<Slot>Footer slot</Slot>}>
      <Lines count={30} />
    </Container>
  ),
};

/** Header, body and footer. Header and footer are placeholders until their components are specified. */
export const HeaderAndFooter: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Container header={<Slot>Header slot</Slot>} footer={<Slot>Footer slot</Slot>}>
        <Lines count={3} />
      </Container>
      <Container variant="modal" inline header={<Slot>Header slot</Slot>} footer={<Slot>Footer slot</Slot>}>
        <p className="text-body-m">Body</p>
      </Container>
    </div>
  ),
};

/** Modal widths, in place: `s` width23 (small confirmation), `m` width30 (default confirmation), `l` width40 (settings). */
export const ModalSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-backdrop p-xxxl">
      {sizes.map((size) => (
        <Container key={size} variant="modal" size={size} inline>
          <p className="text-body-m">
            Size {size}: {size === 'l' ? 'modal with settings' : `${size === 's' ? 'small' : 'default'} confirmation modal`}
          </p>
        </Container>
      ))}
    </div>
  ),
};

function OpenButton({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{label}</Button>
      {open && children(() => setOpen(false))}
    </>
  );
}

/** Confirmation modal over the darkening backdrop. Escape or a click on the backdrop closes it. */
export const ConfirmationModal: Story = {
  render: () => (
    <OpenButton label="Open Confirmation Modal">
      {(close) => (
        <Container
          variant="modal"
          onClose={close}
          aria-label="Delete property"
          header={<Slot>Header slot</Slot>}
          footer={
            <div className="flex justify-end gap-l px-xxl pb-xxl">
              <Button onClick={close}>Cancel</Button>
              <Button variant="danger" onClick={close}>
                Delete
              </Button>
            </div>
          }
        >
          <p className="text-body-m">Delete Harbor View? Its leases and reports are deleted too.</p>
        </Container>
      )}
    </OpenButton>
  ),
};

/** Modal with settings (width40). It stops at 800px (max-h-height50) and the body scrolls. */
export const SettingsModal: Story = {
  render: () => (
    <OpenButton label="Open Settings Modal">
      {(close) => (
        <Container
          variant="modal"
          size="l"
          onClose={close}
          aria-label="Report settings"
          header={<Slot>Header slot</Slot>}
          footer={<Slot>Footer slot</Slot>}
        >
          <Lines count={40} prefix="Setting" />
        </Container>
      )}
    </OpenButton>
  ),
};

/** Drawer on the right, xxl from the top, right and bottom edges, full height, no backdrop. Escape or Close closes it. */
export const Drawer: Story = {
  render: () => (
    <OpenButton label="Open Drawer">
      {(close) => (
        <Container
          variant="drawer"
          onClose={close}
          aria-label="Property details"
          header={<Slot>Header slot</Slot>}
          footer={
            <div className="flex justify-end px-xxl pb-xxl">
              <Button onClick={close}>Close</Button>
            </div>
          }
        >
          <Lines count={12} prefix="Detail" />
        </Container>
      )}
    </OpenButton>
  ),
};

/** Drawer widths, in place: `m` width30 (default), `l` width40. */
export const DrawerSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-surface-muted p-xxxl">
      {(['m', 'l'] as const).map((size) => (
        <div key={size} className="h-64">
          <Container variant="drawer" size={size} inline>
            <p className="text-body-m">Size {size}</p>
          </Container>
        </div>
      ))}
    </div>
  ),
};
