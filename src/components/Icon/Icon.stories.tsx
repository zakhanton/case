import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button } from '../Button';
import { Icon } from './Icon';
import spec from './Icon.spec.md?raw';

const meta = {
  title: 'Components/Icon',
  component: Icon,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { name: 'search-light', size: 16 },
  argTypes: {
    name: { control: 'text' },
    size: { control: 'inline-radio', options: [12, 16, 20, 24, 32] },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-end gap-6 text-on-surface">
      {([12, 16, 20, 24, 32] as const).map((size) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <Icon {...args} size={size} />
          <span className="text-xs text-on-surface-muted">{size}</span>
        </div>
      ))}
    </div>
  ),
};

export const Styles: Story = {
  render: (args) => (
    <div className="flex items-center gap-6 text-on-surface">
      {(['user-light', 'user', 'user-fill', 'user-duotone', 'user-duotone-line'] as const).map((name) => (
        <div key={name} className="flex flex-col items-center gap-2">
          <Icon {...args} name={name} size={24} />
          <span className="font-mono text-xs text-on-surface-muted">{name}</span>
        </div>
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <Icon {...args} name="home-light" size={24} className="text-on-surface" />
      <Icon {...args} name="home-light" size={24} className="text-on-surface-muted" />
      <Icon {...args} name="home-light" size={24} className="text-on-surface-accent" />
      <Icon {...args} name="home-light" size={24} className="text-on-surface-success" />
      <Icon {...args} name="home-light" size={24} className="text-on-surface-danger" />
      <span className="rounded-md bg-primary p-2 text-on-primary">
        <Icon {...args} name="home-light" size={24} />
      </span>
    </div>
  ),
};

export const InButton: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button leadingIcon={<Icon name="add-light" />}>Add asset</Button>
      <Button variant="outline" trailingIcon={<Icon name="expand-down-light" />}>Portfolio</Button>
      <Button variant="ghost" aria-label="Delete asset" leadingIcon={<Icon name="trash-light" label="Delete asset" />} />
    </div>
  ),
};
