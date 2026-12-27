import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { IconButton } from '../Button';
import { Container } from '../Container';
import { PanelHeader } from '../Header';
import type { IconName } from '../Icon';
import { Tabs, TabsContent, TabsList, TabsTrigger, tabsVariants, type TabsVariant } from './Tabs';
import spec from './Tabs.spec.md?raw';

const tabs: { value: string; label: string; icon: IconName; text: string }[] = [
  { value: 'overview', label: 'Overview', icon: 'home', text: 'Occupancy, rent and key dates for Harbor View.' },
  { value: 'units', label: 'Units', icon: 'table', text: '124 units, 9 vacant.' },
  { value: 'leases', label: 'Leases', icon: 'file-dock', text: '115 active leases, 6 expire in the next 90 days.' },
  { value: 'reports', label: 'Reports', icon: 'chart', text: 'Quarterly reports for 2026.' },
];

const many: { value: string; label: string; icon: IconName }[] = [
  ...tabs,
  { value: 'tenants', label: 'Tenants', icon: 'group' },
  { value: 'finance', label: 'Finance', icon: 'money' },
  { value: 'calendar', label: 'Calendar', icon: 'calendar' },
  { value: 'location', label: 'Location', icon: 'map-1' },
  { value: 'alerts', label: 'Alerts', icon: 'bell' },
  { value: 'settings', label: 'Settings', icon: 'setting-line' },
];

type Content = 'text' | 'icon-text' | 'icon';

function Example({ variant = 'default', content = 'text' }: { variant?: TabsVariant; content?: Content }) {
  return (
    <Tabs variant={variant} defaultValue="overview">
      <TabsList aria-label="Property sections">
        {tabs.map((t) =>
          content === 'icon' ? (
            <TabsTrigger key={t.value} value={t.value} icon={t.icon} label={t.label} />
          ) : (
            <TabsTrigger key={t.value} value={t.value} icon={content === 'icon-text' ? t.icon : undefined}>
              {t.label}
            </TabsTrigger>
          ),
        )}
      </TabsList>
      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value}>
          {t.text}
        </TabsContent>
      ))}
    </Tabs>
  );
}

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  parameters: { docs: { description: { component: specDescription(spec) } } },
  args: { variant: 'default', defaultValue: 'overview' },
  argTypes: {
    variant: { control: 'inline-radio', options: tabsVariants },
    value: { control: false },
    onValueChange: { control: false },
  },
  render: (args) => (
    <div className="w-width40">
      <Tabs {...args}>
        <TabsList aria-label="Property sections">
          {tabs.map((t) => (
            <TabsTrigger key={t.value} value={t.value}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((t) => (
          <TabsContent key={t.value} value={t.value}>
            {t.text}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  ),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** `default`: segmented bar for containers; the selected tab is a `surface` pill on the `surface-muted` track. */
export const DefaultVariant: Story = {
  name: 'Default Variant',
  render: () => (
    <div className="flex w-width40 flex-col gap-xxxl">
      <Example variant="default" content="text" />
      <Example variant="default" content="icon-text" />
      <Example variant="default" content="icon" />
    </div>
  ),
};

/** `line`: underline bar for pages; the selected tab has a 2px `line-selected` underline. */
export const LineVariant: Story = {
  name: 'Line Variant',
  render: () => (
    <div className="flex w-width40 flex-col gap-xxxl">
      <Example variant="line" content="text" />
      <Example variant="line" content="icon-text" />
      <Example variant="line" content="icon" />
    </div>
  ),
};

/** A disabled tab can't be selected and is skipped by the arrow keys. */
export const Disabled: Story = {
  render: () => (
    <div className="flex w-width40 flex-col gap-xxxl">
      {tabsVariants.map((variant) => (
        <Tabs key={variant} variant={variant} defaultValue="overview">
          <TabsList aria-label="Property sections">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="units">Units</TabsTrigger>
            <TabsTrigger value="leases" disabled>
              Leases
            </TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>
        </Tabs>
      ))}
    </div>
  ),
};

/** `deselectable`: a click on the selected tab unselects it. For shortcuts to records, where nothing has to be open. */
export const Deselectable: Story = {
  render: () => (
    <div className="w-width40">
      <Tabs variant="line" defaultValue="noi" deselectable>
        <TabsList aria-label="Pinned">
          <TabsTrigger value="noi" icon="database-1">
            Net Operating Income
          </TabsTrigger>
          <TabsTrigger value="cap-rate" icon="database-1">
            Cap Rate
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  ),
};

function PinnedTabs() {
  const [pinned, setPinned] = useState(['Net operating income', 'Cap rate', 'Debt yield']);
  return (
    <div className="w-width40">
      <Tabs variant="line" defaultValue="Net operating income" deselectable>
        <TabsList aria-label="Pinned">
          {pinned.map((name) => (
            <TabsTrigger
              key={name}
              value={name}
              icon="database-1"
              trailing={
                <IconButton
                  icon="close-round"
                  label={`Close ${name}`}
                  variant="ghost"
                  size="s"
                  onClick={() => setPinned((p) => p.filter((n) => n !== name))}
                />
              }
            >
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}

/** `trailing`: an icon button of its own in the tab. Close removes the tab. */
export const WithTrailingButton: Story = { render: () => <PinnedTabs /> };

/** More tabs than fit: the bar scrolls inside itself, with a shade on the side that has hidden tabs. */
export const Scrolling: Story = {
  render: () => (
    <div className="flex w-width30 flex-col gap-xxxl">
      {tabsVariants.map((variant) => (
        <Tabs key={variant} variant={variant} defaultValue="overview">
          <TabsList aria-label="Property sections">
            {many.map((t) => (
              <TabsTrigger key={t.value} value={t.value} icon={t.icon}>
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ))}
    </div>
  ),
};

/** In containers use the `default` variant, at the top of the body. */
export const InContainer: Story = {
  name: 'In Container',
  render: () => (
    <Container variant="modal" size="m" inline header={<PanelHeader title="Harbor View" onClose={() => {}} />}>
      <div className="px-l">
        <Example variant="default" />
      </div>
    </Container>
  ),
};
