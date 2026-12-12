import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { LogoMark, MainNavigation, PRODUCT_NAME } from '../../docs/examples/navigation';
import { IconButton, Button } from '../Button';
import {
  Navigation,
  NavigationBrand,
  NavigationCollapse,
  NavigationContent,
  NavigationFooter,
  NavigationGroup,
  NavigationHeader,
  NavigationItem,
  NavigationSubmenu,
  NavigationSubmenuGroup,
  NavigationSubmenuItem,
  NavigationUser,
} from './Navigation';
import spec from './Navigation.spec.md?raw';

const meta = {
  title: 'Components/Navigation',
  component: Navigation,
  parameters: { layout: 'fullscreen', docs: { description: { component: specDescription(spec) } } },
  args: { collapsed: false },
  argTypes: { collapsed: { control: 'boolean' } },
  render: (args) => <MainNavigation key={String(args.collapsed)} defaultCollapsed={Boolean(args.collapsed)} />,
} satisfies Meta<typeof Navigation>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The working menu: click a dashboard type for its submenu, Settings for the Settings menu, Collapse Menu for the rail. */
export const Default: Story = {};

/** Collapsed: an icon-only rail. Labels show as tooltips on the right; new and warning counts become dots; section names become dividers. */
export const Collapsed: Story = {
  render: () => <MainNavigation defaultCollapsed />,
};

/** A click on a dashboard type opens its submenu beside the menu: add, Show All, dashboard groups with a favorite star. */
export const DashboardsSubmenu: Story = {
  render: () => <MainNavigation defaultSubmenu="financial" />,
};

/** The submenu also opens from the collapsed rail. */
export const DashboardsSubmenuCollapsed: Story = {
  render: () => <MainNavigation defaultCollapsed defaultSubmenu="financial" />,
};

/** Settings replaces the main menu with its own; "Back to Menu" returns. The bottom part stays. */
export const Settings: Story = {
  render: () => <MainNavigation defaultSettings />,
};

/** Settings menu collapsed: "Back to Menu" becomes an icon button. */
export const SettingsCollapsed: Story = {
  render: () => <MainNavigation defaultSettings defaultCollapsed />,
};

/** Item states, expanded and collapsed: default, selected, counter, warning count, tag, submenu closed and open, disabled. */
export const ItemStates: Story = {
  render: () => (
    <div className="flex h-height40 gap-xxxl bg-surface-muted p-xxl">
      {[false, true].map((collapsed) => (
        <Navigation key={String(collapsed)} collapsed={collapsed}>
          <NavigationHeader>
            <NavigationBrand logo={<LogoMark />} name={PRODUCT_NAME} />
          </NavigationHeader>
          <NavigationContent>
            <NavigationGroup label="Item states">
              <NavigationItem icon="search" label="Default" />
              <NavigationItem icon="table" label="Selected" selected />
              <NavigationItem icon="e-mail" label="Counter" count={4} notify />
              <NavigationItem icon="bell" label="Warning Count" count={15} countVariant="warning" />
              <NavigationItem icon="table" label="Tag" tag="Legacy" />
              <NavigationItem icon="bag" label="Submenu" submenu count={11} />
              <NavigationItem icon="money" label="Submenu Open" submenu expanded count={2} />
              <NavigationItem icon="file" label="Disabled" disabled />
            </NavigationGroup>
          </NavigationContent>
          <NavigationFooter>
            <NavigationUser name="Jordan Davis" role="Portfolio manager" />
            <NavigationCollapse />
          </NavigationFooter>
        </Navigation>
      ))}
    </div>
  ),
};

/** The submenu panel on its own. */
export const Submenu: Story = {
  render: () => (
    <div className="flex h-height40 bg-surface-muted p-xxl">
      <NavigationSubmenu
        title="Asset Dashboards"
        actions={
          <>
            <IconButton icon="add-round" label="Add Dashboard" variant="primary" />
            <Button>Show All</Button>
          </>
        }
      >
        <NavigationSubmenuGroup label="Leasing" icon="darhboard" favorite>
          <NavigationSubmenuItem label="Rent Roll" selected />
          <NavigationSubmenuItem label="Occupancy" />
          <NavigationSubmenuItem label="Lease Expirations" />
        </NavigationSubmenuGroup>
        <NavigationSubmenuGroup label="Operations (custom)" icon="widget-alt" favorite={false}>
          <NavigationSubmenuItem label="Work Orders" />
          <NavigationSubmenuItem label="Capital Projects" />
        </NavigationSubmenuGroup>
      </NavigationSubmenu>
    </div>
  ),
};
