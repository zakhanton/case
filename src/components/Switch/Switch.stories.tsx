import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Switch } from './Switch';
import spec from './Switch.spec.md?raw';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { title: 'Email notifications' },
  argTypes: { textSize: { control: 'inline-radio', options: ['s', 'm'] } },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Off, Body M title. Click to turn it On. */
export const Default: Story = {};

export const States: Story = {
  render: (args) => (
    <div className="flex flex-col gap-l">
      <Switch {...args} title="Off" />
      <Switch {...args} title="On" defaultChecked />
      <Switch {...args} title="Disabled, off" disabled />
      <Switch {...args} title="Disabled, on" defaultChecked disabled />
    </div>
  ),
};

/** Body M (default) and Body S (only when asked). */
export const TextSizes: Story = {
  render: (args) => (
    <div className="flex flex-col gap-l">
      <Switch {...args} textSize="m" title="Body M title" defaultChecked />
      <Switch {...args} textSize="s" title="Body S title" defaultChecked />
    </div>
  ),
};

export const WithoutTitle: Story = {
  args: { title: undefined, 'aria-label': 'Email notifications' },
};
