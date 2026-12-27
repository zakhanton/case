import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { MultiSelect, type MultiSelectOption } from './MultiSelect';
import spec from './MultiSelect.spec.md?raw';

const tags: MultiSelectOption[] = ['Debt', 'Income', 'Leasing', 'Lender report', 'Operations', 'Quarterly review'].map(
  (label) => ({ value: label, label }),
);
const people: MultiSelectOption[] = [
  { value: 'maria', label: 'Maria Lopez', description: 'Asset manager', person: true },
  { value: 'david', label: 'David Chen', description: 'Financial analyst', person: true },
  { value: 'sarah', label: 'Sarah Johnson', description: 'Portfolio manager', person: true },
  { value: 'omar', label: 'Omar Haddad', description: 'Property manager', person: true },
];
const objects: MultiSelectOption[] = [
  { value: 'harbor', label: 'Harbor Point', icon: 'building', group: 'Assets' },
  { value: 'elm', label: '12 Elm Street', icon: 'building', group: 'Assets' },
  { value: 'riverside', label: 'Riverside Lofts', icon: 'building', group: 'Assets' },
  { value: 'sunbelt', label: 'Sunbelt Income Fund', icon: 'bubble', group: 'Funds' },
  { value: 'premium', label: 'Premium', icon: 'pie-chart', group: 'Segments' },
];

const meta = {
  title: 'Components/MultiSelect',
  component: MultiSelect,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { label: 'Tags', addLabel: 'Add Tag', options: tags, value: ['Income', 'Lender report'], onChange: () => {} },
  argTypes: {
    options: { control: false },
    value: { control: false },
    onChange: { control: false },
    error: { control: 'text' },
  },
  render: function Render({ value: initial, ...args }) {
    const [value, setValue] = useState(initial);
    return (
      <div className="max-w-width30">
        <MultiSelect {...args} value={value} onChange={setValue} />
      </div>
    );
  },
} satisfies Meta<typeof MultiSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Click a badge to remove it, the button to open the list. */
export const Default: Story = {};

/** Nothing picked yet: only the button. */
export const Empty: Story = { args: { value: [] } };

/** People: an avatar and a second line for each option, with a search field. */
export const People: Story = {
  args: {
    label: 'Notify in Inbox',
    addLabel: 'Add Person',
    search: 'Search people',
    options: people,
    value: ['maria', 'sarah'],
  },
};

/** Options of different kinds: an icon for each, in groups. */
export const Groups: Story = {
  args: { label: 'Objects', addLabel: 'Add Object', options: objects, value: ['harbor', 'sunbelt'] },
};

/**
 * `allLabels`: everything in a group is one pick in the list and one badge in the field. `limit`: the badges past it are
 * behind "1 more", which opens the list.
 */
export const WholeGroupsAndLimit: Story = {
  args: {
    label: 'Objects',
    addLabel: 'Add Object',
    search: 'Search objects',
    options: [
      ...objects.slice(0, 3),
      { value: 'sunbelt', label: 'Sunbelt Income Fund', icon: 'bubble', group: 'Funds' },
      { value: 'urban', label: 'Urban Premium Fund II', icon: 'bubble', group: 'Funds' },
      { value: 'affordable', label: 'Affordable Housing Fund', icon: 'bubble', group: 'Funds' },
      { value: 'premium', label: 'Premium', icon: 'pie-chart', group: 'Segments' },
      { value: 'texas', label: 'Texas', icon: 'pie-chart', group: 'Segments' },
    ],
    allLabels: { Assets: 'All assets', Funds: 'All funds', Segments: 'All segments' },
    limit: 3,
    value: ['harbor', 'elm', 'riverside', 'sunbelt', 'urban', 'premium'],
  },
};

/** Something is missing: shown once people try to save. */
export const WithError: Story = {
  args: { label: 'Notify in Inbox', addLabel: 'Add Person', options: people, value: [], error: 'Select at least one person' },
};

export const Disabled: Story = { args: { disabled: true } };
