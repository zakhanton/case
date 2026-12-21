import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Shortcut, ShortcutGroup } from './Shortcut';
import spec from './Shortcut.spec.md?raw';

const meta = {
  title: 'Components/Shortcut',
  component: Shortcut,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { children: 'K' },
  argTypes: {
    size: { control: 'inline-radio', options: ['xxs', 'xs', 's'] },
    children: { control: 'text' },
  },
} satisfies Meta<typeof Shortcut>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Keys: Story = {
  render: (args) => (
    <div className="flex items-center gap-l">
      <Shortcut {...args}>⌘</Shortcut>
      <Shortcut {...args}>⇧</Shortcut>
      <Shortcut {...args}>⌥</Shortcut>
      <Shortcut {...args}>⌃</Shortcut>
      <Shortcut {...args}>Ctrl</Shortcut>
      <Shortcut {...args}>Enter</Shortcut>
      <Shortcut {...args}>Esc</Shortcut>
    </div>
  ),
};

export const Group: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-xl">
      <ShortcutGroup>
        <Shortcut {...args}>⌘</Shortcut>
        <Shortcut {...args}>K</Shortcut>
      </ShortcutGroup>
      <ShortcutGroup>
        <Shortcut {...args}>Ctrl</Shortcut>
        <span>+</span>
        <Shortcut {...args}>B</Shortcut>
      </ShortcutGroup>
      <ShortcutGroup>
        <Shortcut {...args}>G</Shortcut>
        <span>then</span>
        <Shortcut {...args}>P</Shortcut>
      </ShortcutGroup>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-xl">
      {(['xxs', 'xs', 's'] as const).map((size) => (
        <ShortcutGroup key={size}>
          <Shortcut {...args} size={size}>⌘</Shortcut>
          <Shortcut {...args} size={size}>⇧</Shortcut>
          <Shortcut {...args} size={size}>P</Shortcut>
          <Shortcut {...args} size={size}>Enter</Shortcut>
        </ShortcutGroup>
      ))}
    </div>
  ),
};

export const WithIcon: Story = {
  render: (args) => (
    <div className="flex flex-col items-start gap-xl">
      {(['xxs', 'xs', 's'] as const).map((size) => (
        <div key={size} className="flex items-center gap-l">
          <Shortcut {...args} size={size} icon="arrow-top" children={undefined} />
          <Shortcut {...args} size={size} icon="arrow-down" children={undefined} />
          <Shortcut {...args} size={size} icon="return">Enter</Shortcut>
        </div>
      ))}
    </div>
  ),
};

export const InText: Story = {
  render: (args) => (
    <p className="flex items-center gap-s text-body-m text-on-surface-muted">
      Press
      <ShortcutGroup>
        <Shortcut {...args}>⌘</Shortcut>
        <Shortcut {...args}>K</Shortcut>
      </ShortcutGroup>
      to search properties.
    </p>
  ),
};

export const InMenu: Story = {
  render: (args) => (
    <ul className="flex w-width15 flex-col rounded-md border border-line bg-surface p-s text-body-m text-on-surface shadow-md">
      {[
        ['New lease', ['⌘', 'N']],
        ['Search', ['⌘', 'K']],
        ['Export report', ['⌘', '⇧', 'E']],
      ].map(([label, keys]) => (
        <li key={label as string} className="flex h-height2 items-center justify-between rounded-sm px-l">
          {label}
          <ShortcutGroup>
            {(keys as string[]).map((k) => (
              <Shortcut key={k} {...args}>{k}</Shortcut>
            ))}
          </ShortcutGroup>
        </li>
      ))}
    </ul>
  ),
};
