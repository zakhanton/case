import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { specDescription } from '../../docs/spec';
import { Button, buttonDotColors, buttonVariants } from './Button';
import { ButtonGroup } from './ButtonGroup';
import { FavoriteButton } from './FavoriteButton';
import { IconButton } from './IconButton';
import spec from './Button.spec.md?raw';

const meta = {
  title: 'Components/Button',
  component: Button,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { children: 'Button' },
  argTypes: {
    variant: { control: 'select', options: buttonVariants },
    size: { control: 'inline-radio', options: ['s', 'm', 'l'] },
    dot: { control: 'select', options: [false, ...buttonDotColors] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Button labels use Title Case: `ghost-action` → "Ghost Action". */
const titleCase = (name: string) => name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

/** Label only, outline, size m: the default button. */
export const Default: Story = {};

export const Variants: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-l">
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {titleCase(variant)}
        </Button>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-l">
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant} disabled>
          {titleCase(variant)}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-l">
      <Button {...args} size="s">Small</Button>
      <Button {...args} size="m">Medium</Button>
      <Button {...args} size="l">Large</Button>
    </div>
  ),
};

/** Every slot: leading icon, label, shortcut, counter badge, trailing icon and dot. */
export const AllSlots: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      {(['s', 'm', 'l'] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-l">
          <Button {...args} size={size} leadingIcon="add-round">Leading Icon</Button>
          <Button {...args} size={size} shortcut={['⌘', 'K']}>Shortcut</Button>
          <Button {...args} size={size} counter={12}>Counter</Button>
          <Button {...args} size={size} trailingIcon="expand-down">Trailing Icon</Button>
          <Button {...args} size={size} dot>Dot</Button>
          <Button
            {...args}
            size={size}
            leadingIcon="filter-alt-2"
            shortcut="F"
            counter={3}
            trailingIcon="expand-down"
            dot="accent"
          >
            Filters
          </Button>
        </div>
      ))}
    </div>
  ),
};

/**
 * The counter on every variant: a `secondary` counter on `outline`, `ghost` and `ghost-action`; an `outline` badge
 * on the filled variants, where the light tint would disappear.
 */
export const Counters: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-xl">
      {buttonVariants.map((variant) => (
        <Button key={variant} {...args} variant={variant} counter={3} trailingIcon="expand-down">
          {titleCase(variant)}
        </Button>
      ))}
    </div>
  ),
};

export const Dot: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-xl">
      {buttonDotColors.map((color) => (
        <Button key={color} {...args} dot={color}>
          {titleCase(color)}
        </Button>
      ))}
    </div>
  ),
};

export const IconButtons: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {(['xs', 's', 'm', 'l'] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-l">
          {buttonVariants.map((variant) => (
            <IconButton key={variant} variant={variant} size={size} icon="bell" label={`${titleCase(variant)} ${size.toUpperCase()}`} />
          ))}
          <IconButton size={size} icon="bell" label="Notifications" dot />
          <IconButton size={size} icon="bell" label="Disabled" disabled />
        </div>
      ))}
    </div>
  ),
};

/** `round`: full radius. Only for the close button inside the `Toast` countdown ring. */
export const RoundIconButton: Story = {
  render: () => (
    <div className="flex items-center gap-l rounded-lg bg-primary p-l">
      <IconButton icon="close-round" label="Close" variant="primary" size="s" round />
    </div>
  ),
};

export const Segmented: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {(['s', 'm', 'l'] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-xl">
          <ButtonGroup size={size} label="Period">
            <Button>Month</Button>
            <Button>Quarter</Button>
            <Button>Year</Button>
          </ButtonGroup>
          <ButtonGroup size={size} label="View">
            <IconButton icon="table" label="Table" />
            <IconButton icon="chart" label="Chart" />
            <IconButton icon="map-1" label="Map" />
          </ButtonGroup>
        </div>
      ))}
    </div>
  ),
};

export const Toggle: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-l">
      <Button {...args} pressed={false}>Off</Button>
      <Button {...args} pressed>On</Button>
      <Button {...args} pressed disabled>On, Disabled</Button>
      <IconButton icon="filter" label="Filter, Off" pressed={false} />
      <IconButton icon="filter" label="Filter, On" pressed />
    </div>
  ),
};

function FavoriteDemo({ initial }: { initial: boolean }) {
  const [favorite, setFavorite] = useState(initial);
  return <FavoriteButton favorite={favorite} onChange={setFavorite} />;
}

/** `FavoriteButton`: Off is a regular star; On is a filled star in the warning color. Click to switch. */
export const Favorite: Story = {
  render: () => (
    <div className="flex items-center gap-l">
      <FavoriteDemo initial={false} />
      <FavoriteDemo initial />
    </div>
  ),
};

function SegmentedToggleDemo() {
  const [view, setView] = useState('table');
  return (
    <ButtonGroup label="View">
      {[
        ['table', 'Table'],
        ['chart', 'Chart'],
        ['map-1', 'Map'],
      ].map(([icon, name]) => (
        <Button key={icon} pressed={view === icon} onClick={() => setView(icon)}>
          {name}
        </Button>
      ))}
    </ButtonGroup>
  );
}

/** A segmented control: one toggle On at a time. Click to switch. */
export const SegmentedToggle: Story = { render: () => <SegmentedToggleDemo /> };
