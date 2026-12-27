import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { FavoriteButton, IconButton } from '../Button';
import { Checkbox } from '../Checkbox';
import { Icon } from '../Icon';
import { Switch } from '../Switch';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupLabel,
  ItemMedia,
  ItemPin,
  ItemSeparator,
  ItemTitle,
  ItemTrigger,
  itemVariants,
} from './Item';
import spec from './Item.spec.md?raw';
import { Image } from '../Image';
import asset01 from '../../assets/photos/asset-01.jpg';

const long =
  'Harbor View, 1200 Ocean Boulevard: 12 units, 3 leases expiring this quarter, 2 tenants with overdue rent';

const meta = {
  title: 'Components/Item',
  component: Item,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { variant: 'double', as: 'div', selected: false, disabled: false },
  argTypes: {
    variant: { control: 'inline-radio', options: itemVariants },
    as: { control: 'inline-radio', options: ['div', 'a', 'button', 'label'] },
    children: { control: false },
  },
  render: (args) => (
    <div className="w-width23">
      <Item {...args}>
        <ItemMedia variant={args.variant === 'single' ? 'default' : 'icon'}>
          <Icon name="home" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Harbor View</ItemTitle>
          {args.variant !== 'single' && <ItemDescription>{long}</ItemDescription>}
        </ItemContent>
        <ItemActions>
          <Icon name="expand-right" className="text-on-surface-muted" />
        </ItemActions>
      </Item>
    </div>
  ),
} satisfies Meta<typeof Item>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A two-line item. Switch the variant to see the three text layouts. */
export const Default: Story = {};

/** `single`: one line, fixed height2 (32px); the title truncates. */
export const Single: Story = {
  render: () => (
    <ItemGroup variant="single" className="w-width23">
      <Item>
        <ItemMedia>
          <Icon name="file-dock" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Rent roll</ItemTitle>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia>
          <Icon name="file-dock" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{long}</ItemTitle>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia>
          <Icon name="file-dock" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Lease expirations</ItemTitle>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
};

/** `double`: two lines, fixed height3 (48px); each line truncates when it doesn't fit. */
export const Double: Story = {
  render: () => (
    <ItemGroup variant="double" className="w-width23">
      {[
        { title: 'Harbor View', text: '12 units, 3 leases expiring' },
        { title: 'Maple Court and Maple Court Annex, Building B', text: long },
        { title: 'Riverside Lofts', text: '24 units, fully leased' },
      ].map(({ title, text }) => (
        <Item key={title}>
          <ItemMedia variant="icon">
            <Icon name="home" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{text}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  ),
};

/** `multiline`: flexible height; both texts wrap. Media and actions line up with the top. */
export const Multiline: Story = {
  render: () => (
    <ItemGroup variant="multiline" className="w-width23">
      {[
        { name: 'Maria Lopez', title: 'Lease renewal', text: 'Unit 204, Harbor View. Asked for a 2-year term at the current rent.' },
        { name: 'James Chen', title: 'Overdue rent for Maple Court and Maple Court Annex, Building B', text: long },
        { name: 'Daniel Okafor', title: 'Inspection booked', text: 'Riverside Lofts, Friday' },
      ].map(({ name, title, text }) => (
        <Item key={title}>
          <ItemMedia variant="avatar">
            <Avatar name={name} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{text}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <IconButton size="xs" variant="ghost" icon="meatballs-menu" label={`More actions for ${title}`} />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  ),
};

/** Media: a plain icon (any variant), an icon tile, an image (two-line variants; here a placeholder for a property photo) and an avatar. */
export const Media: Story = {
  render: () => (
    <ItemGroup variant="double" className="w-width23">
      <Item>
        <ItemMedia>
          <Icon name="calendar" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Plain icon</ItemTitle>
          <ItemDescription>Media variant default, on-surface-muted</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="icon">
          <Icon name="calendar" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Icon tile</ItemTitle>
          <ItemDescription>Media variant icon, height2 tile with a line stroke</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="image">
          <Image src={asset01} placeholder="asset" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Image</ItemTitle>
          <ItemDescription>Media variant image, height2, cropped to fill</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="image">
          <Image placeholder="asset" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Image placeholder</ItemTitle>
          <ItemDescription>No photo yet: the asset placeholder</ItemDescription>
        </ItemContent>
      </Item>
      <Item>
        <ItemMedia variant="avatar">
          <Avatar name="Maria Lopez" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Avatar</ItemTitle>
          <ItemDescription>Media variant avatar, Avatar size m</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
};

const people = [
  { name: 'Maria Lopez', role: 'Property manager, Harbor View' },
  { name: 'James Chen', role: 'Tenant, Unit 204' },
  { name: 'Daniel Okafor', role: 'Owner, Riverside Lofts' },
];

/** People: `xs` avatars in a `single` list, `m` avatars in a `double` list. */
export const People: Story = {
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <ItemGroup variant="single" className="w-width15">
        {people.map(({ name }) => (
          <Item key={name} as="button">
            <ItemMedia variant="avatar">
              <Avatar size="xs" name={name} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
      <ItemGroup variant="double" className="w-width23">
        {people.map(({ name, role }) => (
          <Item key={name} as="button">
            <ItemMedia variant="avatar">
              <Avatar name={name} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>{role}</ItemDescription>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
    </div>
  ),
};

/** Clickable items: a link and buttons get hover, pressed and focus states. */
export const Clickable: Story = {
  render: () => (
    <ItemGroup variant="single" className="w-width15">
      <Item as="a" href="#">
        <ItemMedia>
          <Icon name="chart" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Performance</ItemTitle>
        </ItemContent>
      </Item>
      {[
        { label: 'Duplicate', icon: 'file-dock' as const },
        { label: 'Move to folder', icon: 'folder' as const },
        { label: 'Delete', icon: 'trash' as const },
      ].map(({ label, icon }) => (
        <Item key={label} as="button">
          <ItemMedia>
            <Icon name={icon} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{label}</ItemTitle>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  ),
};

/** Default, selected (surface-accent) and disabled items. */
export const States: Story = {
  render: () => (
    <ItemGroup variant="single" className="w-width23">
      <Item as="button">
        <ItemContent>
          <ItemTitle>Default</ItemTitle>
        </ItemContent>
      </Item>
      <Item as="button" selected>
        <ItemContent>
          <ItemTitle>Selected</ItemTitle>
        </ItemContent>
        <ItemActions>
          <Icon name="done" className="text-on-surface-accent" />
        </ItemActions>
      </Item>
      <Item as="button" disabled>
        <ItemMedia>
          <Icon name="lock" />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Disabled</ItemTitle>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
};

function SelectableRows() {
  const units = ['Unit 101', 'Unit 102', 'Unit 103'];
  const [selected, setSelected] = useState<string[]>(['Unit 102']);
  return (
    <ItemGroup variant="double" className="w-width23">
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

/** A switch in the actions of label items: the whole row toggles it. */
export const WithSwitch: Story = {
  render: () => (
    <ItemGroup variant="double" className="w-width23">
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
          <ItemDescription>Every Monday at 9:00</ItemDescription>
        </ItemContent>
        <ItemActions>
          <Switch />
        </ItemActions>
      </Item>
    </ItemGroup>
  ),
};

/** Separators between items, a second text column for a value, and badges in the actions. */
export const WithSeparators: Story = {
  render: () => (
    <ItemGroup variant="double" className="w-width23">
      {[
        { name: 'Harbor View', rent: '$48,200', status: 'Leased' },
        { name: 'Maple Court', rent: '$31,750', status: 'Overdue' },
        { name: 'Riverside Lofts', rent: '$56,900', status: 'Leased' },
      ].map(({ name, rent, status }, i) => (
        <div key={name}>
          {i > 0 && <ItemSeparator />}
          <Item>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>Monthly rent</ItemDescription>
            </ItemContent>
            <ItemContent>
              <ItemTitle>{rent}</ItemTitle>
            </ItemContent>
            <ItemActions>
              <Badge variant={status === 'Leased' ? 'success-muted' : 'danger-muted'} size="xs" label={status} />
            </ItemActions>
          </Item>
        </div>
      ))}
    </ItemGroup>
  ),
};

/** Items to pick from that also have a favorite toggle: `ItemTrigger` makes the row one button under the actions. */
function PickRows() {
  const names = ['Riverside Lofts', 'Station Square', 'Maple Court'];
  const [picked, setPicked] = useState(names[0]);
  const [favorites, setFavorites] = useState([names[1]]);
  return (
    <ItemGroup variant="single" className="w-width23">
      {names.map((name) => (
        <Item key={name} selected={picked === name} onClick={() => setPicked(name)}>
          <ItemTrigger aria-label={name} aria-pressed={picked === name} />
          <ItemMedia>
            <Icon name="building" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <FavoriteButton
              favorite={favorites.includes(name)}
              onClick={(e) => e.stopPropagation()}
              onChange={(on) => setFavorites((f) => (on ? [...f, name] : f.filter((n) => n !== name)))}
            />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

/** Items to pick from that also have a favorite toggle: `ItemTrigger` makes the row one button under the actions. */
export const PickWithActions: Story = { render: () => <PickRows /> };

/** `ItemPin`: hover an item to see its pin, click to pin it. The pin of a pinned item always shows. */
function PinRows() {
  const names = ['Net operating income', 'Cap rate', 'Debt yield'];
  const [picked, setPicked] = useState(names[0]);
  const [pinned, setPinned] = useState([names[1]]);
  return (
    <ItemGroup variant="single" className="w-width23">
      {names.map((name) => (
        <Item key={name} selected={picked === name} onClick={() => setPicked(name)}>
          <ItemTrigger aria-label={name} aria-pressed={picked === name} />
          <ItemMedia>
            <Icon name="database-1" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
          </ItemContent>
          <ItemActions>
            <ItemPin
              pinned={pinned.includes(name)}
              onChange={(on) => setPinned((p) => (on ? [...p, name] : p.filter((n) => n !== name)))}
            />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

/** `ItemPin`: hover an item to see its pin, click to pin it. The pin of a pinned item always shows. */
export const WithPin: Story = { render: () => <PinRows /> };

const entityGroups = [
  { asset: 'Riverside Lofts', entities: ['Riverside Lofts Owner LLC', 'Riverside Retail LLC'] },
  { asset: 'Station Square', entities: ['Station Square Owner LLC', 'Station Square Retail LLC', 'Station Square Parking LLC'] },
];

/** A list split into groups: an `ItemGroupLabel` before each `ItemGroup`, an `ItemSeparator` between groups. */
function GroupedRows() {
  const [selected, setSelected] = useState(entityGroups.flatMap((g) => g.entities).slice(1));
  return (
    <div className="w-width23">
      {entityGroups.map((g, i) => (
        <div key={g.asset}>
          {i > 0 && <ItemSeparator />}
          <ItemGroupLabel>{g.asset}</ItemGroupLabel>
          <ItemGroup variant="single" aria-label={g.asset}>
            {g.entities.map((name) => {
              const on = selected.includes(name);
              return (
                <Item key={name} as="label" selected={on}>
                  <ItemMedia>
                    <Checkbox
                      checked={on}
                      onChange={(e) => setSelected((s) => (e.target.checked ? [...s, name] : s.filter((n) => n !== name)))}
                    />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{name}</ItemTitle>
                  </ItemContent>
                </Item>
              );
            })}
          </ItemGroup>
        </div>
      ))}
    </div>
  );
}

/** Groups in one list (legal entities by asset): CAPS group labels, separators between the groups. */
export const Grouped: Story = {
  render: () => <GroupedRows />,
};
