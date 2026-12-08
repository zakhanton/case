import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { RadioButton } from './RadioButton';
import { RadioGroup } from './RadioGroup';
import spec from './RadioButton.spec.md?raw';

const meta = {
  title: 'Components/RadioButton',
  component: RadioButton,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { value: 'monthly', title: 'Monthly report' },
  argTypes: { textSize: { control: 'inline-radio', options: ['s', 'm'] } },
} satisfies Meta<typeof RadioButton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Off, Body M title. */
export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-l">
      <RadioButton value="off" title="Off" />
      <RadioButton value="on" title="On" defaultChecked />
      <RadioButton value="disabled-off" title="Disabled, off" disabled />
      <RadioButton value="disabled-on" title="Disabled, on" defaultChecked disabled />
    </div>
  ),
};

/** Body M (default) and Body S (only when asked). */
export const TextSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-l">
      <RadioButton value="m" textSize="m" title="Body M title" defaultChecked />
      <RadioButton value="s" textSize="s" title="Body S title" defaultChecked />
    </div>
  ),
};

/** Radio buttons under a label: one is On at a time. */
export const Group: Story = {
  render: () => (
    <div className="flex flex-col gap-xxxl">
      <RadioGroup label="Report frequency" defaultValue="monthly">
        <RadioButton value="weekly" title="Weekly" />
        <RadioButton value="monthly" title="Monthly" />
        <RadioButton value="quarterly" title="Quarterly" />
        <RadioButton value="yearly" title="Yearly" disabled />
      </RadioGroup>
      <RadioGroup label="Horizontal" direction="horizontal" defaultValue="usd">
        <RadioButton value="usd" title="USD" />
        <RadioButton value="eur" title="EUR" />
        <RadioButton value="gbp" title="GBP" />
      </RadioGroup>
      <RadioGroup label="Disabled group" defaultValue="usd" disabled>
        <RadioButton value="usd" title="USD" />
        <RadioButton value="eur" title="EUR" />
      </RadioGroup>
    </div>
  ),
};
