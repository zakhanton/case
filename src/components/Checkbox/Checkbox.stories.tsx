import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Checkbox } from './Checkbox';
import { CheckboxGroup } from './CheckboxGroup';
import spec from './Checkbox.spec.md?raw';

const meta = {
  title: 'Components/Checkbox',
  component: Checkbox,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { title: 'Include archived properties' },
  argTypes: { textSize: { control: 'inline-radio', options: ['s', 'm'] } },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Off, Body M title. Click to turn it On. */
export const Default: Story = {};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-l">
      <Checkbox {...args} title="Off" />
      <Checkbox {...args} title="On" defaultChecked />
      <Checkbox {...args} title="Indeterminate" indeterminate />
      <Checkbox {...args} title="Disabled, off" disabled />
      <Checkbox {...args} title="Disabled, on" defaultChecked disabled />
      <Checkbox {...args} title="Disabled, indeterminate" indeterminate disabled />
    </div>
  ),
};

/** Body M (default) and Body S (only when asked). */
export const TextSizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-l">
      <Checkbox {...args} textSize="m" title="Body M title" defaultChecked />
      <Checkbox {...args} textSize="s" title="Body S title" defaultChecked />
    </div>
  ),
};

export const WithoutTitle: Story = {
  args: { title: undefined, 'aria-label': 'Select row' },
};

/** Checkboxes under a label. */
export const Group: Story = {
  render: () => (
    <div className="flex flex-col gap-xxxl">
      <CheckboxGroup label="Property types">
        <Checkbox title="Office" defaultChecked />
        <Checkbox title="Retail" />
        <Checkbox title="Industrial" defaultChecked />
        <Checkbox title="Residential" disabled />
      </CheckboxGroup>
      <CheckboxGroup label="Horizontal" direction="horizontal">
        <Checkbox title="Office" defaultChecked />
        <Checkbox title="Retail" />
        <Checkbox title="Industrial" />
      </CheckboxGroup>
    </div>
  ),
};
