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
  args: { label: 'Property name', placeholder: 'Enter a name' },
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
  { value: 'riverside', label: 'Riverside Offices' },
  { value: 'north', label: 'North Logistics Park' },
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
      <Input {...args} label="Error with caption" defaultValue="Harbor" error="A property with this name already exists" />
      <Input {...args} label="Disabled" disabled />
      <Input {...args} label="Disabled, filled" defaultValue="Harbor Point" disabled />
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
      <Input {...args} label="Leading icon" leadingIcon="search" placeholder="Search properties" />
      <Input {...args} label="Trailing icon" trailingIcon="calendar" placeholder="Select a date" />
      <Input {...args} label="Both icons" leadingIcon="user" trailingIcon="close-round" defaultValue="Anna Berg" />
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
      <SelectInput label="Leading icon" leadingIcon="pin" placeholder="Select a property" options={properties} />
      <SelectInput label="Error" placeholder="Select a property" options={properties} error="Select a property" />
      <SelectInput label="Disabled" placeholder="Select a property" options={properties} disabled />
    </div>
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
      <TextArea label="Error with caption" defaultValue="Too short" error="Enter at least 20 characters" />
      <TextArea label="Disabled" placeholder="Add notes about this property" disabled />
      <TextArea label="Disabled, filled" defaultValue="Roof repairs are scheduled for March." disabled />
    </div>
  ),
};

/** 3 lines by default; reserve more with `rows` only when a field needs it. */
export const TextAreaRows: Story = {
  name: 'Text Area Rows',
  render: () => (
    <div className="flex flex-col gap-xl">
      <TextArea label="3 lines (default)" placeholder="Add a comment" />
      <TextArea label="5 lines" rows={5} placeholder="Describe the property" />
      <TextArea label="8 lines" rows={8} placeholder="Describe the property" />
    </div>
  ),
};
