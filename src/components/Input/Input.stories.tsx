import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Input, inputSizes } from './Input';
import { SelectInput } from './SelectInput';
import { TextArea } from './TextArea';
import spec from './Input.spec.md?raw';

const meta = {
  title: 'Components/Input',
  component: Input,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { label: 'Property Name', placeholder: 'Enter a name' },
  argTypes: {
    size: { control: 'inline-radio', options: inputSizes },
    error: { control: 'text' },
  },
  decorators: [(Story) => <div className="max-w-width23"><Story /></div>],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

const properties = [
  { value: 'harbor', label: 'Harbor Point' },
  { value: 'elm', label: '12 Elm Street' },
  { value: 'riverside', label: 'Riverside Lofts' },
  { value: 'north', label: 'Northgate Village' },
];

/** Size `m` with a label and a placeholder. */
export const Default: Story = {};

/** Placeholder (`on-surface-muted`) and filled text (`on-surface`). Hover and focus to see the stroke change. */
export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      <Input {...args} label="Placeholder" />
      <Input {...args} label="Filled" defaultValue="Harbor Point" />
      <Input {...args} label="Error" defaultValue="Harbor" error />
      <Input {...args} label="Error With Caption" defaultValue="Harbor" error="A property with this name already exists" />
      <Input {...args} label="Disabled" disabled />
      <Input {...args} label="Disabled, Filled" defaultValue="Harbor Point" disabled />
    </div>
  ),
};

/** Only the height and the label change; padding stays `px-l`. `l` uses the `m` label. */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      {inputSizes.map((size) => (
        <Input key={size} {...args} size={size} label={`Size ${size}`} leadingIcon="search" placeholder="Search properties" />
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      <Input {...args} label="Leading Icon" leadingIcon="search" placeholder="Search properties" />
      <Input {...args} label="Trailing Icon" trailingIcon="calendar" placeholder="Select a date" />
      <Input {...args} label="Both Icons" leadingIcon="user" trailingIcon="close-round" defaultValue="Anna Berg" />
    </div>
  ),
};

/** A number's unit stays in the box, in `on-surface-muted`. */
export const WithUnits: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      <Input {...args} label="Rent per Unit" unitBefore="$" placeholder="0" defaultValue="1,850" inputMode="decimal" />
      <Input {...args} label="Occupancy" unitAfter="%" placeholder="0" defaultValue="93" inputMode="decimal" />
      <Input {...args} label="Rentable Area" unitAfter="sq ft" placeholder="0" inputMode="decimal" />
      <Input {...args} label="Disabled" unitAfter="%" defaultValue="93" disabled />
    </div>
  ),
};

export const WithoutLabel: Story = {
  args: { label: undefined, 'aria-label': 'Search properties', leadingIcon: 'search', placeholder: 'Search properties' },
};

/** `SelectInput`: click to open the list of options. */
export const Select: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      <SelectInput label="Property" placeholder="Select a property" options={properties} />
      <SelectInput label="Selected" options={properties} defaultValue="elm" />
      <SelectInput label="Leading Icon" leadingIcon="pin" placeholder="Select a property" options={properties} />
      <SelectInput label="Error" placeholder="Select a property" options={properties} error="Select a property" />
      <SelectInput label="Disabled" placeholder="Select a property" options={properties} disabled />
    </div>
  ),
};

/** For more than 8 options, `search` puts a search field over the list. Options of different kinds have an icon. */
export const SelectWithSearch: Story = {
  render: () => (
    <SelectInput
      label="Formula or Variable"
      placeholder="Select a formula or variable"
      search="Search formulas and variables"
      options={[
        { value: 'cap', label: 'Cap rate', icon: 'database-1' },
        { value: 'dscr', label: 'DSCR', icon: 'database-1' },
        { value: 'expenses', label: 'Expense ratio', icon: 'database-1' },
        { value: 'loan', label: 'Loan balance', icon: 'database' },
        { value: 'ltv', label: 'Loan to value', icon: 'database-1' },
        { value: 'noi', label: 'Net operating income', icon: 'database-1' },
        { value: 'occupancy', label: 'Occupancy', icon: 'database-1' },
        { value: 'rent', label: 'Rent per unit', icon: 'database-1' },
        { value: 'units', label: 'Total units', icon: 'database' },
      ]}
    />
  ),
};

/** Options with a second line. */
export const SelectWithDescriptions: Story = {
  render: () => (
    <SelectInput
      label="Notification"
      defaultValue="once"
      options={[
        { value: 'once', label: 'Once', description: 'When the value crosses the threshold' },
        { value: 'daily', label: 'Every day', description: 'Until the value is back to normal' },
      ]}
    />
  ),
};

export const SelectSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {inputSizes.map((size) => (
        <SelectInput key={size} size={size} label={`Size ${size}`} placeholder="Select a property" options={properties} />
      ))}
    </div>
  ),
};

/** `TextArea`: the `m` input box with a height reserved for 3 lines of text. Longer text scrolls. */
export const TextAreaStates: Story = {
  name: 'Text Area',
  render: () => (
    <div className="flex flex-col gap-xl">
      <TextArea label="Notes" placeholder="Add notes about this property" />
      <TextArea
        label="Filled"
        defaultValue="Roof repairs are scheduled for March. The tenant on the second floor has asked to extend the lease by two years and to add four parking spaces."
      />
      <TextArea label="Error" defaultValue="Too short" error />
      <TextArea label="Error With Caption" defaultValue="Too short" error="Enter at least 20 characters" />
      <TextArea label="Disabled" placeholder="Add notes about this property" disabled />
      <TextArea label="Disabled, Filled" defaultValue="Roof repairs are scheduled for March." disabled />
    </div>
  ),
};

/** 3 lines by default; reserve more with `rows` only when a field needs it. */
export const TextAreaRows: Story = {
  name: 'Text Area Rows',
  render: () => (
    <div className="flex flex-col gap-xl">
      <TextArea label="3 Lines (Default)" placeholder="Add a comment" />
      <TextArea label="5 Lines" rows={5} placeholder="Describe the property" />
      <TextArea label="8 Lines" rows={8} placeholder="Describe the property" />
    </div>
  ),
};
