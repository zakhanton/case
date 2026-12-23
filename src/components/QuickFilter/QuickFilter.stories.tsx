import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { QuickFilter, type QuickFilterOption, type QuickFilterProps } from './QuickFilter';
import spec from './QuickFilter.spec.md?raw';

const filters: QuickFilterOption[] = [
  { id: 'occupancy', name: 'Bottom 5 Occupancy', conditions: 1 },
  { id: 'noi', name: 'NOI Top Performers', conditions: 2 },
  { id: 'affordable', name: 'Underperforming Affordable', conditions: 3 },
  { id: 'texas', name: 'Texas Without Retail', conditions: 0, selection: '3 assets' },
];

function Example(props: Omit<QuickFilterProps, 'onChange'>) {
  const [value, setValue] = useState(props.value);
  return <QuickFilter {...props} value={value} onChange={setValue} />;
}

/** Room under the button for the open popup, so it stays inside the story. */
const roomy = 'flex h-80 items-start';

const meta = {
  title: 'Components/QuickFilter',
  component: QuickFilter,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { filters, value: null, onChange: () => {}, align: 'start' },
  argTypes: {
    align: { control: 'inline-radio', options: ['start', 'end'] },
    filters: { control: false },
    value: { control: false },
    onChange: { control: false },
    onCreate: { control: false },
  },
  render: (args) => (
    <div className="flex">
      <Example {...args} />
    </div>
  ),
} satisfies Meta<typeof QuickFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

/** No filter applied. Click the button and pick one: the button turns On and shows its name. */
export const Default: Story = {};

/** A filter is applied: its name on the button, in the On colors. A long name truncates. */
export const Applied: Story = {
  render: () => (
    <div className="flex flex-wrap gap-xl">
      <Example filters={filters} value="occupancy" align="start" />
      <Example
        filters={[{ id: 'long', name: 'Affordable With Occupancy Below Target and High Arrears', conditions: 3 }]}
        value="long"
        align="start"
      />
    </div>
  ),
};

/** The list open: name and number of conditions; the applied filter is selected. "New Filter" is in the header. */
export const Open: Story = {
  render: () => (
    <div className={roomy}>
      <Example filters={filters} value="noi" align="start" defaultOpen />
    </div>
  ),
};

/** No asset meets the conditions of a filter: it is disabled and says so. */
export const NothingMatches: Story = {
  name: 'Nothing Matches',
  render: () => (
    <div className={roomy}>
      <Example filters={filters.map((f) => (f.id === 'affordable' ? { ...f, disabled: true } : f))} value={null} align="start" defaultOpen />
    </div>
  ),
};

/** No saved filters yet. */
export const NoFilters: Story = {
  name: 'No Filters',
  render: () => (
    <div className={roomy}>
      <Example filters={[]} value={null} align="start" defaultOpen />
    </div>
  ),
};
