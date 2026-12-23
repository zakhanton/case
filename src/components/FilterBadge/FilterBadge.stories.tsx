import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { entityOptions, objectKinds, objectOptions } from '../../docs/examples/dashboard';
import { FilterBadge, filterBadgeTexts, filterSelections, type FilterBadgeProps } from './FilterBadge';
import spec from './FilterBadge.spec.md?raw';

/** A controlled filter badge that prints the selected ids under it. */
function Example(props: Omit<FilterBadgeProps, 'onChange'>) {
  const [value, setValue] = useState(props.value);
  const [favorites, setFavorites] = useState(props.favorites);
  return (
    <div className="flex flex-col items-start gap-s">
      <FilterBadge
        {...props}
        value={value}
        onChange={setValue}
        favorites={favorites}
        onFavoritesChange={favorites && setFavorites}
      />
      <p className="text-caption text-on-surface-muted">Value: {value.join(', ')}</p>
    </div>
  );
}

/** Room under the badges for an open dropdown, so it stays inside the story. */
const roomy = 'flex h-height40 flex-wrap items-start gap-xxxl';

const meta = {
  title: 'Components/FilterBadge',
  component: FilterBadge,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: {
    label: 'Objects',
    icon: '3d-box',
    selection: 'switchable',
    badgeText: 'name',
    options: objectOptions,
    kinds: objectKinds,
    favorites: ['riverside', 'harbor', 'elm', 'fund-sunbelt', 'segment-texas'],
    value: ['riverside'],
    onChange: () => {},
    onSaveAsFilter: () => {},
    onSaveAsSegment: () => {},
  },
  argTypes: {
    selection: { control: 'inline-radio', options: filterSelections },
    badgeText: { control: 'inline-radio', options: filterBadgeTexts },
    options: { control: false },
    kinds: { control: false },
    favorites: { control: false },
    onFavoritesChange: { control: false },
    value: { control: false },
    onChange: { control: false },
    countLabel: { control: false },
    onSaveAsFilter: { control: false },
    onSaveAsSegment: { control: false },
    defaultDraft: { control: false },
  },
  render: (args) => (
    <div className="flex">
      <Example key={args.selection} {...args} />
    </div>
  ),
} satisfies Meta<typeof FilterBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Objects (assets, funds, segments), one at a time or several (switchable). Click the badge. */
export const Default: Story = {};

/** Props of the Objects filter of a dashboard. */
const objects = {
  label: 'Objects',
  icon: '3d-box',
  selection: 'switchable',
  options: objectOptions,
  kinds: objectKinds,
  favorites: ['riverside', 'harbor', 'elm', 'fund-sunbelt', 'segment-texas'],
  onSaveAsFilter: () => {},
  onSaveAsSegment: () => {},
} as const satisfies Partial<FilterBadgeProps>;

/**
 * The badge text. Objects (`badgeText` `name`): one shows its name, several of one kind their count ("3 assets", "2
 * funds") with the kind's icon, every one of a kind its `allLabel`, several kinds "3 objects" with `3d-box`. Legal
 * entities (`count`): selected of available, "2 of 2" with every one selected; the only entity of an asset shows its name.
 */
export const BadgeText: Story = {
  name: 'Badge Text',
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example {...objects} value={['riverside']} />
      <Example {...objects} value={['fund-sunbelt']} />
      <Example {...objects} value={['riverside', 'station', 'linden']} />
      <Example {...objects} value={['fund-sunbelt', 'fund-premium', 'fund-affordable']} />
      <Example {...objects} value={['station', 'market', 'fund-premium']} />
      <Example
        label="Legal Entities"
        icon="group-share"
        badgeText="count"
        options={entityOptions(['riverside'])}
        value={['riverside-0', 'riverside-1']}
        allLabel="All legal entities"
      />
      <Example
        label="Legal Entities"
        icon="group-share"
        badgeText="count"
        options={entityOptions(['riverside'])}
        value={['riverside-0']}
        allLabel="All legal entities"
      />
      <Example
        label="Legal Entities"
        icon="group-share"
        badgeText="count"
        options={entityOptions(['westbrook'])}
        value={['westbrook-0']}
        allLabel="All legal entities"
      />
    </div>
  ),
};

/**
 * Single selection (`switchable`, "Select multiple" off): a click on an item picks it and closes the list; the star
 * only changes the favorite. More than 8 options bring a search field.
 */
export const SingleSelection: Story = {
  name: 'Single Selection',
  render: () => (
    <div className={roomy}>
      <Example {...objects} value={['station']} defaultOpen />
    </div>
  ),
};

/**
 * Multiple selection ("Select multiple" on): checkboxes; the tab of a kind starts with its "All assets" item
 * (indeterminate while some are selected). With 2 or more objects selected the floating footer always shows; this
 * selection is applied, so Apply and the close button are disabled. The last selected option can't be unchecked.
 */
export const MultipleSelection: Story = {
  name: 'Multiple Selection',
  render: () => (
    <div className={roomy}>
      <Example {...objects} value={['riverside', 'station', 'linden']} defaultOpen />
    </div>
  ),
};

/**
 * Unapplied changes (`multiple`): Station Square and Linden Terrace were just checked. The floating footer shows how
 * many options are checked, Apply, "Save as Filter" and "Save as Segment" (objects only) and a close button; the badge and the page keep the
 * old selection until Apply. The close button brings the old selection back; closing the dropdown drops the changes too.
 */
export const UnappliedChanges: Story = {
  name: 'Unapplied Changes',
  render: () => (
    <div className={roomy}>
      <Example
        {...objects}
        value={['riverside', 'maple']}
        defaultDraft={['riverside', 'maple', 'station', 'linden']}
        defaultOpen
      />
    </div>
  ),
};

/**
 * Grouped: legal entities of three assets, under the asset names (`multiple` only, no "Select multiple" switch).
 * With one asset the list has no group headings.
 */
export const Grouped: Story = {
  render: () => {
    const options = entityOptions(['riverside', 'station', 'linden']);
    return (
      <div className={roomy}>
        <Example
          label="Legal Entities"
          icon="group-share"
          badgeText="count"
          options={options}
          value={options.map((o) => o.id).filter((id) => id !== 'station-2')}
          allLabel="All legal entities"
          defaultOpen
        />
      </div>
    );
  },
};

/** One asset's legal entities: two options, no headings, no "All" item, no search. */
export const FewOptions: Story = {
  name: 'Few Options',
  render: () => (
    <div className="flex h-64 flex-wrap items-start gap-xxxl">
      <Example
        label="Legal Entities"
        icon="group-share"
        badgeText="count"
        options={entityOptions(['riverside'])}
        value={['riverside-0', 'riverside-1']}
        allLabel="All legal entities"
        defaultOpen
      />
    </div>
  ),
};

/** Disabled: no options to pick from. */
export const Disabled: Story = {
  render: () => (
    <div className="flex">
      <FilterBadge label="Legal Entities" icon="group-share" options={[]} value={[]} onChange={() => {}} />
    </div>
  ),
};
