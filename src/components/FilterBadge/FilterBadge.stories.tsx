import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { assetOptions, entityOptions } from '../../docs/examples/dashboard';
import { FilterBadge, filterBadgeTexts, filterSelections, type FilterBadgeProps } from './FilterBadge';
import spec from './FilterBadge.spec.md?raw';

/** A controlled filter badge that prints the selected ids under it. */
function Example(props: Omit<FilterBadgeProps, 'onChange'>) {
  const [value, setValue] = useState(props.value);
  return (
    <div className="flex flex-col items-start gap-s">
      <FilterBadge {...props} value={value} onChange={setValue} />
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
    label: 'Assets',
    icon: 'building',
    selection: 'switchable',
    badgeText: 'name',
    options: assetOptions,
    value: ['riverside'],
    onChange: () => {},
    allLabel: 'All assets',
    onSaveAsFilter: () => {},
  },
  argTypes: {
    selection: { control: 'inline-radio', options: filterSelections },
    badgeText: { control: 'inline-radio', options: filterBadgeTexts },
    options: { control: false },
    value: { control: false },
    onChange: { control: false },
    countLabel: { control: false },
    onSaveAsFilter: { control: false },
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

/** Assets, one at a time or several (switchable). Click the badge. */
export const Default: Story = {};

/**
 * The badge text. Assets (`badgeText` `name`): one option shows its name, several the count ("3 assets"), every option
 * `allLabel`. Legal entities (`count`): selected of available, "2 of 2" with every one selected; the only entity of an
 * asset shows its name. Icons: `building` for assets, `group-share` for legal entities.
 */
export const BadgeText: Story = {
  name: 'Badge Text',
  render: () => (
    <div className="flex flex-wrap items-start gap-xxxl">
      <Example label="Assets" icon="building" options={assetOptions} value={['riverside']} allLabel="All assets" />
      <Example
        label="Assets"
        icon="building"
        options={assetOptions}
        value={['riverside', 'station', 'linden']}
        allLabel="All assets"
      />
      <Example label="Assets" icon="building" options={assetOptions} value={assetOptions.map((o) => o.id)} allLabel="All assets" />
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
 * Single selection (`switchable`, "Select multiple" off): the options are buttons; a click picks one and closes the
 * list. More than 8 options bring a search field.
 */
export const SingleSelection: Story = {
  name: 'Single Selection',
  render: () => (
    <div className={roomy}>
      <Example label="Assets" icon="building" selection="switchable" options={assetOptions} value={['station']} allLabel="All assets" defaultOpen />
    </div>
  ),
};

/**
 * Multiple selection ("Select multiple" on): checkboxes, an "All assets" item (indeterminate while some are
 * selected). A change brings the floating footer (see Unapplied Changes). The last selected option can't be unchecked.
 */
export const MultipleSelection: Story = {
  name: 'Multiple Selection',
  render: () => (
    <div className={roomy}>
      <Example
        label="Assets"
        icon="building"
        selection="switchable"
        options={assetOptions}
        value={['riverside', 'station', 'linden']}
        allLabel="All assets"
        defaultOpen
      />
    </div>
  ),
};

/**
 * Unapplied changes (`multiple`): Station Square and Linden Retail Park were just checked. The floating footer shows
 * how many options are checked, Apply, "Save as Filter" (assets only) and a close button; the badge and the page keep the old selection until Apply.
 * The close button brings the old selection back; closing the dropdown drops the changes too.
 */
export const UnappliedChanges: Story = {
  name: 'Unapplied Changes',
  render: () => (
    <div className={roomy}>
      <Example
        label="Assets"
        icon="building"
        selection="switchable"
        options={assetOptions}
        value={['riverside', 'maple']}
        defaultDraft={['riverside', 'maple', 'station', 'linden']}
        onSaveAsFilter={() => {}}
        allLabel="All assets"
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
