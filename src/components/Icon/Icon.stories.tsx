import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Button, IconButton } from '../Button';
import { Icon } from './Icon';
import spec from './Icon.spec.md?raw';

const meta = {
  title: 'Components/Icon',
  component: Icon,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { name: 'search', size: 16 },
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
          <span className="text-body-s text-on-surface-muted">{size}</span>
        </div>
      ))}
    </div>
  ),
};

export const Styles: Story = {
  render: (args) => (
    <div className="flex items-center gap-6 text-on-surface">
      {(['user', 'user-light', 'user-fill', 'user-duotone', 'user-duotone-line'] as const).map((name) => (
        <div key={name} className="flex flex-col items-center gap-2">
          <Icon {...args} name={name} size={24} />
          <span className="font-mono text-body-s text-on-surface-muted">{name}</span>
        </div>
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: (args) => (
    <div className="flex items-center gap-4">
      <Icon {...args} name="home" size={24} className="text-on-surface" />
      <Icon {...args} name="home" size={24} className="text-on-surface-muted" />
      <Icon {...args} name="home" size={24} className="text-on-surface-accent" />
      <Icon {...args} name="home" size={24} className="text-on-surface-success" />
      <Icon {...args} name="home" size={24} className="text-on-surface-danger" />
      <span className="rounded-md bg-primary p-2 text-on-primary">
        <Icon {...args} name="home" size={24} />
      </span>
    </div>
  ),
};

export const InButton: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button variant="primary" leadingIcon="add-round">Add Asset</Button>
      <Button trailingIcon="expand-down">Portfolio</Button>
      <IconButton variant="ghost" icon="trash" label="Delete Asset" />
    </div>
  ),
};

/** Product logo: `logo` and `logo-full` keep their brand colors; `logo-mono` takes the text color (grey with `on-surface-muted`). */
export const Logo: Story = {
  render: () => (
    <div className="flex items-center gap-xxxl">
      <Icon name="logo-full" size={32} label="Logo with name" />
      <Icon name="logo" size={32} label="Logo" />
      <span className="text-on-surface-muted">
        <Icon name="logo-mono" size={32} label="Logo, grey" />
      </span>
      <span className="text-on-surface">
        <Icon name="logo-mono" size={32} label="Logo, one color" />
      </span>
    </div>
  ),
};
