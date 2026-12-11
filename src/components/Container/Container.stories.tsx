import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Avatar } from '../Avatar';
import { Button, IconButton } from '../Button';
import { Checkbox } from '../Checkbox';
import { FloatingFooter, ModalFooter } from '../Footer';
import { PanelHeader, PopupHeader } from '../Header';
import { Icon } from '../Icon';
import { SelectInput } from '../Input';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../Item';
import { Container, type ContainerSize } from './Container';
import spec from './Container.spec.md?raw';

/** Selection state for the examples with a floating footer. */
function useSelection(initial: number[] = []) {
  const [selected, setSelected] = useState<number[]>(initial);
  const toggle = (i: number, on: boolean) => setSelected((s) => (on ? [...s, i] : s.filter((n) => n !== i)));
  return { selected, toggle, clear: () => setSelected([]) };
}

/** Selectable `Item` rows: a click anywhere on a row toggles its checkbox. One line, or two with a description. */
function SelectableLines({
  count,
  prefix = 'Item',
  description,
  selected,
  toggle,
}: {
  count: number;
  prefix?: string;
  description?: string;
} & Pick<ReturnType<typeof useSelection>, 'selected' | 'toggle'>) {
  return (
    <ItemGroup variant={description ? 'double' : 'single'}>
      {Array.from({ length: count }, (_, i) => {
        const on = selected.includes(i);
        return (
          <Item key={i} as="label" selected={on}>
            <ItemMedia>
              <Checkbox checked={on} onChange={(e) => toggle(i, e.target.checked)} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>
                {prefix} {i + 1}
              </ItemTitle>
              {description && <ItemDescription>{description}</ItemDescription>}
            </ItemContent>
          </Item>
        );
      })}
    </ItemGroup>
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

/** Clickable `Item` rows (hover and pressed backgrounds): one line, or two with an icon tile and a description (`double`). */
function Lines({ count, prefix = 'Item', double = false }: { count: number; prefix?: string; double?: boolean }) {
  return (
    <ItemGroup variant={double ? 'double' : 'single'}>
      {Array.from({ length: count }, (_, i) => (
        <Item key={i} as="button">
          {double && (
            <ItemMedia variant="icon">
              <Icon name="file-dock" />
            </ItemMedia>
          )}
          <ItemContent>
            <ItemTitle>
              {prefix} {i + 1}
            </ItemTitle>
            {double && <ItemDescription>Applies to every report of this portfolio</ItemDescription>}
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}

const people = [
  { name: 'Maria Lopez', role: 'Property manager, Harbor View' },
  { name: 'James Chen', role: 'Property manager, Maple Court' },
  { name: 'Daniel Okafor', role: 'Leasing agent, Riverside Lofts' },
  { name: 'Sofia Rossi', role: 'Accountant, all properties' },
  { name: 'Liam Novak', role: 'Leasing agent, Oak Plaza' },
];

/** `Item` rows for people: `xs` avatars in one line, `m` avatars with a role in two. */
function People({ double = false }: { double?: boolean }) {
  return (
    <ItemGroup variant={double ? 'double' : 'single'}>
      {people.map(({ name, role }) => (
        <Item key={name} as="button">
          <ItemMedia variant="avatar">
            <Avatar size={double ? 'm' : 'xs'} name={name} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
            {double && <ItemDescription>{role}</ItemDescription>}
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}

/** Plain text in a modal or drawer body: px-l lines it up with the header title. */
function Text({ children }: { children: ReactNode }) {
  return <p className="px-l text-body-m">{children}</p>;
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

/**
 * Popups and dropdowns stop at 640px (max-h-height40); the body scrolls, the header and the floating footer stay.
 * While the footer shows, the body gets height5 bottom padding so the last rows scroll out from under it.
 */
export const MaxHeight: Story = {
  render: () => <SelectablePopup title="Properties" count={30} prefix="Property" initial={[0, 1]} />,
};

/** Shows its container with the body scrolled to `at` (0 top … 1 end), so a story can show each shade state. */
function ScrolledTo({ at, children }: { at: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const body = ref.current?.querySelector<HTMLElement>('.overflow-y-auto');
    if (body) body.scrollTop = (body.scrollHeight - body.clientHeight) * at;
  }, [at]);
  return <div ref={ref}>{children}</div>;
}

/**
 * Scroll shades: while the body has content hidden above or below, a 24px (height1-5) shade fades from `surface` to
 * transparent over that edge. At the top only the bottom shade shows, in the middle both, at the end only the top one.
 * No strokes separate the header from the body.
 */
export const ScrollShades: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      {[
        { at: 0, title: 'Scrolled to Top' },
        { at: 0.5, title: 'Scrolled Halfway' },
        { at: 1, title: 'Scrolled to End' },
      ].map(({ at, title }) => (
        <ScrolledTo key={title} at={at}>
          <Container size="s" header={<PopupHeader title={title} />}>
            <Lines count={30} prefix="Property" />
          </Container>
        </ScrolledTo>
      ))}
    </div>
  ),
};

/**
 * Header stroke is off by default. Add it only when it is explicitly specified, with `divider` on `PopupHeader` or
 * `PanelHeader`. The modal footer never has a stroke.
 */
export const HeaderDivider: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-backdrop p-xxxl">
      <Container header={<PopupHeader title="With Divider" divider />}>
        <Lines count={3} prefix="Report" />
      </Container>
      <Container
        variant="modal"
        inline
        header={<PanelHeader title="With Divider" onClose={() => {}} divider />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="success">Save</Button>} />}
      >
        <Text>The header has a 1px line bottom stroke; the footer has none.</Text>
      </Container>
    </div>
  ),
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
        <Text>Body</Text>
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
        <Text>Success main button</Text>
      </Container>
      <Container
        variant="modal"
        inline
        confirmation
        header={<PanelHeader title="Delete Property" />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="danger">Delete</Button>} />}
      >
        <Text>Danger main button, confirmation modal</Text>
      </Container>
      <Container
        variant="modal"
        inline
        header={<PanelHeader title="Import Units" onClose={() => {}} />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="primary">Continue</Button>} />}
      >
        <Text>Primary main button</Text>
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
        <Text>Extra outline button before the main button</Text>
      </Container>
    </div>
  ),
};

/** People in containers: a dropdown with one-line rows and `xs` avatars, a drawer with two-line rows and `m` avatars. */
export const WithAvatars: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Container variant="dropdown" size="s" header={<PopupHeader title="Assign To" />}>
        <People />
      </Container>
      <Container
        variant="drawer"
        inline
        header={<PanelHeader title="Team" subtitle="5 people manage this portfolio" onClose={() => {}} />}
      >
        <People double />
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
                <IconButton size="s" variant="ghost" icon="refresh" label="Refresh" />
                <IconButton size="s" variant="ghost" icon="setting-line" label="Notification settings" />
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
        <Text>Title only</Text>
      </Container>
      <Container
        variant="modal"
        inline
        header={
          <PanelHeader title="Report Settings" subtitle="Applies to every report of this portfolio" onClose={() => {}} />
        }
      >
        <Text>Title and subtitle</Text>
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
        <Text>Title, subtitle and an extra icon button</Text>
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
          confirmation={size !== 'l'}
          header={<PanelHeader title={`Size ${size.toUpperCase()}`} onClose={() => {}} />}
        >
          <Text>
            Size {size}: {size === 'l' ? 'modal with settings' : `${size === 's' ? 'small' : 'default'} confirmation modal`}
          </Text>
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

/**
 * Confirmation modal (`confirmation`) over the darkening backdrop: no strokes (a header `divider` is ignored), one centered
 * title line (no subtitle) and a centered body; the header has no icon buttons, only the footer has actions.
 * Escape or a click on the backdrop closes it.
 */
export const ConfirmationModal: Story = {
  render: () => (
    <OpenButton label="Open Confirmation Modal">
      {(close) => (
        <Container
          variant="modal"
          confirmation
          onClose={close}
          aria-labelledby="delete-property-title"
          header={<PanelHeader title="Delete Property" titleId="delete-property-title" />}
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
          <Text>Delete Harbor View? Its leases and reports are deleted too.</Text>
        </Container>
      )}
    </OpenButton>
  ),
};

/** Confirmation modal in place, to compare with a regular modal: one centered title line (no subtitle), centered body, no header icon buttons. */
export const ConfirmationModalInline: Story = {
  name: 'Confirmation Modal (In Place)',
  render: () => (
    <div className="flex flex-col items-start gap-xxxl bg-backdrop p-xxxl">
      <Container
        variant="modal"
        inline
        confirmation
        header={<PanelHeader title="Delete Property" />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="danger">Delete</Button>} />}
      >
        <Text>Delete Harbor View? Its leases and reports are deleted too.</Text>
      </Container>
      <Container
        variant="modal"
        size="s"
        inline
        confirmation
        header={<PanelHeader title="Discard Changes" />}
        footer={<ModalFooter onCancel={() => {}} actions={<Button variant="primary">Discard</Button>} />}
      >
        <Text>Leave this page and discard your changes?</Text>
      </Container>
    </div>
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
          <Lines count={40} prefix="Setting" double />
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
              <Button variant="primary">Export</Button>
            </>
          }
        />
      }
    >
      <SelectableLines
        count={12}
        prefix="Unit"
        description="2 bedrooms, lease ends March 2027"
        selected={selected}
        toggle={toggle}
      />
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
            <Text>Size {size}</Text>
          </Container>
        </div>
      ))}
    </div>
  ),
};
