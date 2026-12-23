import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { ObjectFilters, type ObjectFiltersProps, type QuickFilterOption, type SavedFilterOption } from './ObjectFilters';
import spec from './ObjectFilters.spec.md?raw';

const savedFilters: SavedFilterOption[] = [
  { id: 'occupancy', name: 'Bottom 5 Occupancy', conditions: 1 },
  { id: 'noi', name: 'NOI Top Performers', conditions: 2 },
  { id: 'affordable', name: 'Underperforming Affordable', conditions: 3 },
  { id: 'texas', name: 'Texas Without Retail', conditions: 0, selection: '3 assets' },
];

const quickFilters: QuickFilterOption[] = [
  { id: 'state', name: 'State' },
  { id: 'city', name: 'City' },
  { id: 'class', name: 'Class' },
  { id: 'occupancy', name: 'Occupancy' },
  { id: 'unit-count', name: 'Unit Count' },
  { id: 'noi', name: 'NOI' },
];

function Example(props: Omit<ObjectFiltersProps, 'onChange' | 'quickFilters'>) {
  const [value, setValue] = useState(props.value);
  return <ObjectFilters quickFilters={quickFilters} {...props} value={value} onChange={setValue} />;
}

/** Room under the button for the open popup, so it stays inside the story. */
const roomy = 'flex h-height50 items-start';

const meta = {
  title: 'Components/ObjectFilters',
  component: ObjectFilters,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { savedFilters, quickFilters, value: null, onChange: () => {}, align: 'start' },
  argTypes: {
    align: { control: 'inline-radio', options: ['start', 'end'] },
    savedFilters: { control: false },
    quickFilters: { control: false },
    value: { control: false },
    onChange: { control: false },
    onQuickFilter: { control: false },
    onMoreFilters: { control: false },
    onCreate: { control: false },
  },
  render: (args) => (
    <div className="flex">
      <Example {...args} />
    </div>
  ),
} satisfies Meta<typeof ObjectFilters>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No filter applied. Click the button and pick a saved one: the button turns On and shows its name. */
export const Default: Story = {};

/** A saved filter is applied: its name on the button, in the On colors. A long name truncates. */
export const Applied: Story = {
  render: () => (
    <div className="flex flex-wrap gap-xl">
      <Example savedFilters={savedFilters} value="occupancy" align="start" />
      <Example
        savedFilters={[{ id: 'long', name: 'Affordable With Occupancy Below Target and High Arrears', conditions: 3 }]}
        value="long"
        align="start"
      />
    </div>
  ),
};

/**
 * The list open. "Saved Filters": name and number of conditions, the applied one is selected. "Quick Filters": the most
 * often used filters, then "More Filters"; the chevron leads to a filter's values. "New Filter" is in the header.
 */
export const Open: Story = {
  render: () => (
    <div className={roomy}>
      <Example savedFilters={savedFilters} value="noi" align="start" defaultOpen />
    </div>
  ),
};

/** No asset meets the conditions of a saved filter: it is disabled and says so. */
export const NothingMatches: Story = {
  name: 'Nothing Matches',
  render: () => (
    <div className={roomy}>
      <Example savedFilters={savedFilters.map((f) => (f.id === 'affordable' ? { ...f, disabled: true } : f))} value={null} align="start" defaultOpen />
    </div>
  ),
};

/** No saved filters yet: an empty state in their group; the quick filters stay. */
export const NoSavedFilters: Story = {
  name: 'No Saved Filters',
  render: () => (
    <div className={roomy}>
      <Example savedFilters={[]} value={null} align="start" defaultOpen />
    </div>
  ),
};
