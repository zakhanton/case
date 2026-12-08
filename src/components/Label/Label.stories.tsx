import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Label } from './Label';
import spec from './Label.spec.md?raw';

const meta = {
  title: 'Components/Label',
  component: Label,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { children: 'Lease start date' },
  argTypes: {
    size: { control: 'inline-radio', options: ['s', 'm'] },
    as: { control: 'inline-radio', options: ['label', 'legend'] },
  },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Size `s`: Body S, medium. */
export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      <Label {...args} size="s">Small label (Body S)</Label>
      <Label {...args} size="m">Medium label (Body M)</Label>
    </div>
  ),
};
