import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Badge } from '../Badge';
import { Button, IconButton } from '../Button';
import { Checkbox } from '../Checkbox';
import { Icon } from '../Icon';
import { Switch } from '../Switch';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemHeader,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  type ItemSize,
  type ItemVariant,
} from './Item';
import spec from './Item.spec.md?raw';

const variants: ItemVariant[] = ['default', 'outline', 'muted'];
const sizes: ItemSize[] = ['s', 'm', 'l'];

const meta = {
  title: 'Components/Item',
  component: Item,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { variant: 'outline', size: 'm', as: 'div', selected: false, disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: variants },
    size: { control: 'inline-radio', options: sizes },
    as: { control: 'inline-radio', options: ['div', 'a', 'button', 'label'] },
    children: { control: false },
  },
  render: (args) => (
    <div className="w-width30">
      <Item {...args}>
        <ItemMedia variant="icon">
          <Icon name="home" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Harbor View</ItemTitle>
          <ItemDescription>12 units, 3 leases expiring this quarter</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Button size="s">Open</Button>
        </ItemActions>
      </Item>
    </div>
  ),
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Outline item with an icon tile, title, description and an action. */
export const Default: Story = {};

/** `default` transparent, `outline` line stroke, `muted` surface-muted background. */
export const Variants: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xl">
      {variants.map((variant) => (
        <Item key={variant} variant={variant}>
          <ItemContent>
            <ItemTitle>Variant {variant}</ItemTitle>
            <ItemDescription>Monthly rent roll, updated today</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="s">View</Button>
          </ItemActions>
        </Item>
      ))}
    </div>
  ),
};

/** `s` compact rows (popups, dropdowns), `m` default (modals, drawers), `l` standalone items and cards. */
export const Sizes: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xl">
      {sizes.map((size) => (
        <Item key={size} variant="outline" size={size}>
          <ItemMedia>
            <Icon name="file-dock" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Size {size}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <Icon name="expand-right" className="text-on-surface-muted" />
          </ItemActions>
        </Item>
      ))}
    </div>
  ),
};

/** Media: a plain icon, an icon tile, and an image (here a placeholder for a property photo). */
export const Media: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xl">
      <Item variant="outline">
        <ItemMedia>
          <Icon name="bell" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Plain icon</ItemTitle>
          <ItemDescription>Media variant default: the icon in on-surface-muted</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="icon">
          <Icon name="calendar" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Icon tile</ItemTitle>
          <ItemDescription>Media variant icon: height2 tile with a line stroke</ItemDescription>
        </ItemContent>
      </Item>
      <Item variant="outline">
        <ItemMedia variant="image">
          <div className="flex size-full items-center justify-center bg-surface-accent text-on-surface-accent">
            <Icon name="home" />
          </div>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Image</ItemTitle>
          <ItemDescription>Media variant image: 40px, cropped to fill</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

/** Clickable items: a link and a button get hover, pressed and focus states. */
export const Clickable: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xl">
      <Item as="a" href="#" variant="outline">
        <ItemMedia>
          <Icon name="chart" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Portfolio performance</ItemTitle>
          <ItemDescription>Link item: the whole row opens the report</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Icon name="expand-right" className="text-on-surface-muted" />
        </ItemActions>
      </Item>
      <Item as="button" variant="outline">
        <ItemMedia>
          <Icon name="folder" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Lease documents</ItemTitle>
          <ItemDescription>Button item: the whole row is one button</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

/** Selected (surface-accent, line-accent stroke on outline) and disabled items. */
export const States: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xl">
      <Item as="button" selected>
        <ItemContent>
          <ItemTitle>Selected, default variant</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Icon name="done" className="text-on-surface-accent" />
        </ItemActions>
      </Item>
      <Item as="button" variant="outline" selected>
        <ItemContent>
          <ItemTitle>Selected, outline variant</ItemTitle>
        </ItemContent>
      </Item>
      <Item as="button" variant="outline" disabled>
        <ItemMedia>
          <Icon name="lock" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Disabled</ItemTitle>
          <ItemDescription>Not available for archived properties</ItemDescription>
        </ItemContent>
      </Item>
    </div>
  ),
};

function SelectableRows() {
  const units = ['Unit 101', 'Unit 102', 'Unit 103'];
  const [selected, setSelected] = useState<string[]>(['Unit 102']);
  return (
    <ItemGroup className="w-width30">
      {units.map((unit) => {
        const on = selected.includes(unit);
        return (
          <Item key={unit} as="label" selected={on}>
            <ItemMedia>
              <Checkbox
                checked={on}
                onChange={(e) => setSelected((s) => (e.target.checked ? [...s, unit] : s.filter((u) => u !== unit)))}
              />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{unit}</ItemTitle>
              <ItemDescription>2 bedrooms, lease ends March 2027</ItemDescription>
            </ItemContent>
          </Item>
        );
      })}
    </ItemGroup>
  );
}

/** `as="label"`: a click anywhere on the row toggles its checkbox; checked rows are `selected`. */
export const Selectable: Story = {
  render: () => <SelectableRows />,
};

/** A switch in the actions of a label item: the whole row toggles it. */
export const WithSwitch: Story = {
  render: () => (
    <ItemGroup className="w-width30">
      <Item as="label">
        <ItemContent>
          <ItemTitle>Email notifications</ItemTitle>
          <ItemDescription>Lease expirations and overdue rent</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch defaultChecked />
        </ItemActions>
      </Item>
      <Item as="label">
        <ItemContent>
          <ItemTitle>Weekly digest</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Switch />
        </ItemActions>
      </Item>
    </ItemGroup>
  ),
};

/** A group with separators, a second content column for a value, and icon button actions. */
export const Group: Story = {
  render: () => (
    <ItemGroup className="w-width30">
      {[
        { name: 'Harbor View', rent: '$48,200' },
        { name: 'Maple Court', rent: '$31,750' },
        { name: 'Riverside Lofts', rent: '$56,900' },
      ].map(({ name, rent }, i) => (
        <div key={name}>
          {i > 0 && <ItemSeparator />}
          <Item>
            <ItemMedia variant="icon">
              <Icon name="home" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>Monthly rent</ItemDescription>
            </ItemContent>
            <ItemContent>
              <ItemTitle>{rent}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <IconButton size="s" variant="ghost" icon="meatballs-menu" label={`More actions for ${name}`} />
            </ItemActions>
          </Item>
        </div>
      ))}
    </ItemGroup>
  ),
};

/** Header and footer rows: a title with a badge above, meta information and buttons under. */
export const HeaderAndFooter: Story = {
  render: () => (
    <div className="w-width30">
      <Item variant="outline" size="l">
        <ItemHeader>
          <ItemTitle>Lease renewal</ItemTitle>
          <Badge variant="warning-muted" size="xs" label="Due in 30 days" />
        </ItemHeader>
        <ItemContent>
          <ItemDescription>Unit 204, Harbor View. Tenant asked for a 2-year term at the current rent.</ItemDescription>
        </ItemContent>
        <ItemFooter>
          <span className="text-body-s text-on-surface-muted">Updated today</span>
          <div className="flex items-center gap-l">
            <Button size="s">Decline</Button>
            <Button size="s" variant="success">
              Approve
            </Button>
          </div>
        </ItemFooter>
      </Item>
    </div>
  ),
};

/** Menu rows, as in the "More" popup of a floating footer: size `s` button items. */
export const Menu: Story = {
  render: () => (
    <ItemGroup className="w-width15">
      {[
        { label: 'Duplicate', icon: 'file-dock' as const },
        { label: 'Move to folder', icon: 'folder' as const },
        { label: 'Delete', icon: 'trash' as const },
      ].map(({ label, icon }) => (
        <Item key={label} as="button" size="s">
          <ItemMedia>
            <Icon name={icon} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="font-normal">{label}</ItemTitle>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  ),
};
