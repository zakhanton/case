import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button, IconButton } from '../Button';
import { Checkbox } from '../Checkbox';
import { FloatingFooter, FooterDivider, ModalFooter } from '../Footer';
import { PanelHeader, PopupHeader } from '../Header';
import { SelectInput } from '../Input';
import { Container, type ContainerSize } from './Container';
import spec from './Container.spec.md?raw';

/** Selection state for the examples with a floating footer. */
function useSelection(initial: number[] = []) {
  const [selected, setSelected] = useState<number[]>(initial);
  const toggle = (i: number, on: boolean) => setSelected((s) => (on ? [...s, i] : s.filter((n) => n !== i)));
  return { selected, toggle, clear: () => setSelected([]) };
}

/** Rows with checkboxes, for a popup, dropdown or drawer body. */
function SelectableLines({
  count,
  prefix = 'Item',
  selected,
  toggle,
}: {
  count: number;
  prefix?: string;
} & Pick<ReturnType<typeof useSelection>, 'selected' | 'toggle'>) {
  return (
    <ul>
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="flex h-height2 items-center px-l">
          <Checkbox
            title={`${prefix} ${i + 1}`}
            checked={selected.includes(i)}
            onChange={(e) => toggle(i, e.target.checked)}
          />
        </li>
      ))}
    </ul>
  );
}

/** A container whose rows can be selected; its floating footer shows while some are. */
function SelectablePopup({
  count,
  prefix,
  initial,
  title,
  variant = 'popup',
}: {
  count: number;
  prefix?: string;
  initial?: number[];
  title: string;
  variant?: 'popup' | 'dropdown';
}) {
  const { selected, toggle, clear } = useSelection(initial);
  return (
    <Container
      variant={variant}
      header={<PopupHeader title={title} />}
      footer={
        <FloatingFooter
          count={selected.length}
          onClose={clear}
          actions={<Button variant="primary">Export</Button>}
        />
      }
    >
      <SelectableLines count={count} prefix={prefix} selected={selected} toggle={toggle} />
    </Container>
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

/** Popups and dropdowns stop at 640px (max-h-height40); the body scrolls, the header and the floating footer stay. */
export const MaxHeight: Story = {
  render: () => <SelectablePopup title="Properties" count={30} prefix="Property" initial={[0, 1]} />,
};

/**
 * Header, body and footer: `PopupHeader` and `FloatingFooter` on a popup or dropdown (select rows to show the footer),
 * `PanelHeader` and `ModalFooter` on a modal.
 */
export const HeaderAndFooter: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <SelectablePopup title="Notifications" count={6} prefix="Notification" initial={[1]} />
      <Container
        variant="modal"
        inline
        header={<PanelHeader title="Modal Title" onClose={() => {}} />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="success">Save</Button>} />}
      >
        <p className="text-body-m">Body</p>
      </Container>
    </div>
  ),
};

/** Floating footers in a popup and a dropdown: they appear over the body, `xxl` from the edges, while rows are selected. */
export const FloatingFooters: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <SelectablePopup title="Reports" count={6} prefix="Report" initial={[0, 2]} />
      <SelectablePopup variant="dropdown" title="Properties" count={6} prefix="Property" initial={[3]} />
    </div>
  ),
};

/** Modal footers: Cancel at the left side; `success`, `danger` or `primary` main button at the right side, optionally after an extra outline button. */
export const ModalFooters: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-backdrop p-xxxl">
      <Container
        variant="modal"
        inline
        header={<PanelHeader title="Edit Lease" onClose={() => {}} />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="success">Save</Button>} />}
      >
        <p className="text-body-m">Success main button</p>
      </Container>
      <Container
        variant="modal"
        inline
        header={<PanelHeader title="Delete Property" onClose={() => {}} />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="danger">Delete</Button>} />}
      >
        <p className="text-body-m">Danger main button</p>
      </Container>
      <Container
        variant="modal"
        inline
        header={<PanelHeader title="Import Units" onClose={() => {}} />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="primary">Continue</Button>} />}
      >
        <p className="text-body-m">Primary main button</p>
      </Container>
      <Container
        variant="modal"
        inline
        header={<PanelHeader title="Publish Report" onClose={() => {}} />}
        footer={
          <ModalFooter
            onCancel={() => {}}
            actions={
              <>
                <Button>Save Draft</Button>
                <Button variant="success">Publish</Button>
              </>
            }
          />
        }
      >
        <p className="text-body-m">Extra outline button before the main button</p>
      </Container>
    </div>
  ),
};

/** Popup and dropdown headers: title only, and with xs ghost icon buttons at the right side. */
export const PopupHeaders: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Container header={<PopupHeader title="Recent Reports" />}>
        <Lines count={3} prefix="Report" />
      </Container>
      <Container
        header={
          <PopupHeader
            title="Notifications"
            actions={
              <>
                <IconButton size="xs" variant="ghost" icon="refresh" label="Refresh" />
                <IconButton size="xs" variant="ghost" icon="setting-line" label="Notification settings" />
              </>
            }
          />
        }
      >
        <Lines count={3} prefix="Notification" />
      </Container>
      <Container variant="dropdown" header={<PopupHeader title="Properties" />}>
        <Lines count={3} prefix="Property" />
      </Container>
    </div>
  ),
};

/** Modal and drawer headers: title only (height3), title and subtitle (height4), and an icon button before close. */
export const PanelHeaders: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-backdrop p-xxxl">
      <Container variant="modal" inline header={<PanelHeader title="Delete Property" onClose={() => {}} />}>
        <p className="text-body-m">Title only</p>
      </Container>
      <Container
        variant="modal"
        inline
        header={
          <PanelHeader title="Report Settings" subtitle="Applies to every report of this portfolio" onClose={() => {}} />
        }
      >
        <p className="text-body-m">Title and subtitle</p>
      </Container>
      <Container
        variant="drawer"
        inline
        header={
          <PanelHeader
            title="Harbor View"
            subtitle="12 units, 3 leases expiring"
            onClose={() => {}}
            action={<IconButton size="s" variant="ghost" icon="edit-alt" label="Edit property" />}
          />
        }
      >
        <p className="text-body-m">Title, subtitle and an extra icon button</p>
      </Container>
    </div>
  ),
};

/** Modal widths, in place: `s` width23 (small confirmation), `m` width30 (default confirmation), `l` width40 (settings). */
export const ModalSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-backdrop p-xxxl">
      {sizes.map((size) => (
        <Container
          key={size}
          variant="modal"
          size={size}
          inline
          header={<PanelHeader title={`Size ${size.toUpperCase()}`} onClose={() => {}} />}
        >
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
          aria-labelledby="delete-property-title"
          header={<PanelHeader title="Delete Property" titleId="delete-property-title" onClose={close} />}
          footer={
            <ModalFooter
              onCancel={close}
              actions={
                <Button variant="danger" onClick={close}>
                  Delete
                </Button>
              }
            />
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
          aria-labelledby="report-settings-title"
          header={
            <PanelHeader
              title="Report Settings"
              subtitle="Applies to every report of this portfolio"
              titleId="report-settings-title"
              onClose={close}
            />
          }
          footer={
            <ModalFooter
              onCancel={close}
              actions={
                <>
                  <Button onClick={close}>Reset to Default</Button>
                  <Button variant="success" onClick={close}>
                    Save
                  </Button>
                </>
              }
            />
          }
        >
          <Lines count={40} prefix="Setting" />
        </Container>
      )}
    </OpenButton>
  ),
};

function DrawerDemo({ close }: { close: () => void }) {
  const { selected, toggle, clear } = useSelection();
  return (
    <Container
      variant="drawer"
      onClose={close}
      aria-labelledby="property-details-title"
      header={
        <PanelHeader
          title="Harbor View"
          subtitle="12 units, 3 leases expiring"
          titleId="property-details-title"
          onClose={close}
          action={<IconButton size="s" variant="ghost" icon="edit-alt" label="Edit property" />}
        />
      }
      footer={
        <FloatingFooter
          count={selected.length}
          onClose={clear}
          actions={
            <>
              <Button variant="primary">Renew Leases</Button>
              <FooterDivider />
              <Button variant="primary">Export</Button>
            </>
          }
        />
      }
    >
      <SelectableLines count={12} prefix="Unit" selected={selected} toggle={toggle} />
    </Container>
  );
}

/**
 * Drawer on the right, xxl from the top, right and bottom edges, full height, no backdrop. Escape or the close button closes it.
 * Select units to show the floating footer.
 */
export const Drawer: Story = {
  render: () => <OpenButton label="Open Drawer">{(close) => <DrawerDemo close={close} />}</OpenButton>,
};

/** Drawer widths, in place: `m` width30 (default), `l` width40. */
export const DrawerSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-surface-muted p-xxxl">
      {(['m', 'l'] as const).map((size) => (
        <div key={size} className="h-64">
          <Container
            variant="drawer"
            size={size}
            inline
            header={<PanelHeader title={`Size ${size.toUpperCase()}`} onClose={() => {}} />}
          >
            <p className="text-body-m">Size {size}</p>
          </Container>
        </div>
      ))}
    </div>
  ),
};
