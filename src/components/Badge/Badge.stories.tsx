import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { Badge, actionVariants, badgeVariants, statusVariants } from './Badge';
import spec from './Badge.spec.md?raw';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { label: 'Badge' },
  argTypes: {
    variant: { control: 'select', options: badgeVariants },
    size: { control: 'inline-radio', options: ['xxs', 'xs', 's'] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Status: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      {(['xxs', 'xs', 's'] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-l">
          {statusVariants.map((variant) => (
            <Badge key={variant} {...args} size={size} variant={variant} label={variant} />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Action: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      {(['xxs', 'xs', 's'] as const).map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-l">
          {actionVariants.map((variant) => (
            <Badge key={variant} {...args} size={size} variant={variant} label={variant} onClick={() => {}} />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div className="flex items-center gap-l">
      <Badge {...args} size="xxs" label="Extra extra small" />
      <Badge {...args} size="xs" label="Extra small" />
      <Badge {...args} size="s" label="Small" />
    </div>
  ),
};

export const WithIcons: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      {(['xxs', 'xs', 's'] as const).map((size) => (
        <div key={size} className="flex items-center gap-l">
          <Badge {...args} size={size} leadingIcon="check-ring-round" label="Leading" />
          <Badge {...args} size={size} trailingIcon="close-round" label="Trailing" />
          <Badge {...args} size={size} leadingIcon="star" trailingIcon="close-round" label="Both" />
        </div>
      ))}
    </div>
  ),
};

export const StatusWithIcon: Story = {
  render: (args) => (
    <div className="flex items-center gap-l">
      <Badge {...args} variant="success-muted" leadingIcon="check-ring-round" label="Leased" />
      <Badge {...args} variant="warning-muted" label="Expiring" />
      <Badge {...args} variant="danger-muted" label="Overdue" />
    </div>
  ),
};

export const GhostAction: Story = {
  render: (args) => (
    <div className="flex flex-col gap-xl">
      {(['xxs', 'xs', 's'] as const).map((size) => (
        <div key={size} className="flex items-center gap-l">
          <Badge {...args} size={size} variant="ghost" label="Ghost" />
          <Badge {...args} size={size} variant="ghost-action" label="Lease #1042" onClick={() => {}} />
          <Badge {...args} size={size} variant="ghost-action" trailingIcon="arrow-right" label="Open report" onClick={() => {}} />
          <Badge {...args} size={size} variant="ghost-action" label="Disabled" disabled />
        </div>
      ))}
    </div>
  ),
};

export const GhostActionInTable: Story = {
  render: (args) => (
    <table className="border-collapse text-body-m text-on-surface">
      <tbody>
        {[
          ['Unit 4B', 'Atlas Logistics'],
          ['Unit 7A', 'Northwind Retail'],
        ].map(([unit, tenant]) => (
          <tr key={unit} className="border-b border-line">
            <td className="px-l py-s">{unit}</td>
            <td className="px-l py-s">
              <Badge {...args} variant="ghost-action" label={tenant} trailingIcon="arrow-right" onClick={() => {}} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

export const Clickable: Story = {
  args: { variant: 'accent', label: 'Filter', trailingIcon: 'close-round', onClick: () => {} },
};

export const InteractiveStatus: Story = {
  args: { variant: 'accent-muted', interactive: true, label: 'Muted, interactive', onClick: () => {} },
};

export const Disabled: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-l">
      {actionVariants.map((variant) => (
        <Badge key={variant} {...args} variant={variant} label={variant} disabled />
      ))}
    </div>
  ),
};

export const Counter: Story = {
  render: (args) => (
    <div className="flex items-center gap-l">
      <Badge {...args} counter size="xxs" label={3} />
      <Badge {...args} counter size="xs" label={3} />
      <Badge {...args} counter size="s" label={12} />
      <Badge {...args} counter size="s" label="99+" />
    </div>
  ),
};

export const InteractiveCounter: Story = {
  render: (args) => (
    <div className="flex items-center gap-l">
      <Badge {...args} counter interactive size="xs" label={3} onClick={() => {}} />
      <Badge {...args} counter interactive size="s" label={12} onClick={() => {}} />
    </div>
  ),
};
