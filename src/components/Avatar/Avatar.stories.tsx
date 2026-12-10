import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Avatar, avatarSizes } from './Avatar';
import spec from './Avatar.spec.md?raw';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { name: 'Maria Lopez', size: 'm' },
  argTypes: {
    size: { control: 'inline-radio', options: avatarSizes },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Initials from the name. */
export const Default: Story = {};

/** `xs` 20px (height1-25), `s` 24px (height1-5), `m` 32px (height2). */
export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-xl">
      {avatarSizes.map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

/** Initials from the first and last word, one initial for a single word, and the `user` icon without a name. */
export const Content: Story = {
  render: () => (
    <div className="flex flex-col gap-xl">
      {avatarSizes.map((size) => (
        <div key={size} className="flex items-center gap-xl">
          <Avatar size={size} name="Maria Lopez" />
          <Avatar size={size} name="James Robert Chen" />
          <Avatar size={size} name="Harbor" />
          <Avatar size={size} />
        </div>
      ))}
    </div>
  ),
};

/** A photo that fails to load falls back to the initials. */
export const PhotoFallback: Story = {
  args: { src: 'missing-photo.jpg', name: 'Daniel Okafor' },
};
