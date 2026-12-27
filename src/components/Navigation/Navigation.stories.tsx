import type { Meta, StoryObj } from '@storybook/react-vite';
import { specDescription } from '../../docs/spec';
import { LogoFull, LogoMark, MainNavigation, PRODUCT_NAME, PortalNavigation } from '../../docs/examples/navigation';
import { AppShell } from '../../templates/AppShell';
import { Badge } from '../Badge';
import { PageHeader } from '../Header';
import { Icon } from '../Icon';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../Item';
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

/** The working menu: click a dashboard type for its submenu, Settings for the Settings menu. The small grip on the menu's right stroke, beside the logo, turns blue on hover; a click on it collapses or expands the menu, as Collapse Menu does. */
export const Default: Story = {};

/** Collapsed: an icon-only rail. Labels show as tooltips on the right; accent and warning counts become dots; section labels become dividers of the same height, so every icon stays in place; */
export const Collapsed: Story = {
  render: () => <MainNavigation defaultCollapsed />,
};

/** A click on a dashboard type opens its submenu beside the menu: add, Show All and dashboard groups. */
export const DashboardsSubmenu: Story = {
  render: () => <MainNavigation defaultSubmenu="financial" />,
};

/** The submenu also opens from the collapsed rail. */
export const DashboardsSubmenuCollapsed: Story = {
  render: () => <MainNavigation defaultCollapsed defaultSubmenu="financial" />,
};

/** The Inbox opens its notifications in the same panel: unread first, without group icons. */
export const InboxSubmenu: Story = {
  render: () => (
    <MainNavigation
      defaultSubmenu="inbox"
      counts={{ inbox: 1, alerts: 15 }}
      inbox={({ back, close }) => (
        <NavigationSubmenu title="Inbox" onClose={back} actions={<Button>Mark All as Read</Button>}>
          <NavigationSubmenuGroup label="New">
            <ItemGroup variant="multiline" aria-label="New">
              <Item as="button" onClick={close}>
                <ItemMedia>
                  <Icon name="bell" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Low occupancy, Oakwood Gardens</ItemTitle>
                  <ItemDescription>88.9%, below 90% · 12/04/2026</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Badge size="xs" variant="danger-muted" label="Critical" />
                </ItemActions>
              </Item>
            </ItemGroup>
          </NavigationSubmenuGroup>
          <NavigationSubmenuGroup label="Earlier">
            <ItemGroup variant="multiline" aria-label="Earlier">
              <Item as="button" onClick={close}>
                <ItemMedia>
                  <Icon name="wallet-alt" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>Budget ready for review</ItemTitle>
                  <ItemDescription>Elm Park Apartments, version 2 · 12/08/2026</ItemDescription>
                </ItemContent>
              </Item>
            </ItemGroup>
          </NavigationSubmenuGroup>
        </NavigationSubmenu>
      )}
    />
  ),
};

/** Settings replaces the main menu with its own, without the bottom part; "Back to Menu" returns. */
export const Settings: Story = {
  render: () => <MainNavigation defaultSettings />,
};

/** Settings opened from the collapsed rail: always expanded, no handle. "Back to Menu" returns to the rail. */
export const SettingsFromCollapsed: Story = {
  render: () => <MainNavigation defaultSettings defaultCollapsed />,
};

/** Item states, expanded and collapsed: default, selected, counter, accent and warning counts, tag, submenu closed and open, disabled. */
export const ItemStates: Story = {
  render: () => (
    <div className="flex h-height40 gap-xxxl bg-surface-muted p-xxl">
      {[false, true].map((collapsed) => (
        <Navigation key={String(collapsed)} collapsed={collapsed}>
          <NavigationHeader>
            <NavigationBrand logo={<LogoMark />} fullLogo={<LogoFull />} name={PRODUCT_NAME} />
          </NavigationHeader>
          <NavigationContent>
            <NavigationGroup label="Item States">
              <NavigationItem icon="search" label="Default" />
              <NavigationItem icon="table" label="Selected" selected />
              <NavigationItem icon="e-mail" label="Counter" count={7} />
              <NavigationItem icon="message" label="New Items" count={4} countVariant="accent" />
              <NavigationItem icon="bell" label="Warning Count" count={15} countVariant="warning" />
              <NavigationItem icon="table" label="Tag" tag="Legacy" />
              <NavigationItem icon="bag" label="Submenu" submenu />
              <NavigationItem icon="money" label="Submenu Open" submenu expanded />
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
        title="Object Dashboards"
        actions={
          <>
            <IconButton icon="add-round" label="Add Dashboard" variant="primary" />
            <Button>Show All</Button>
          </>
        }
      >
        <NavigationSubmenuGroup label="Leasing" icon="logo">
          <NavigationSubmenuItem label="Rent Roll" selected />
          <NavigationSubmenuItem label="Occupancy" />
          <NavigationSubmenuItem label="Lease Expirations" />
        </NavigationSubmenuGroup>
        <NavigationSubmenuGroup label="Operations (Custom)" icon="darhboard">
          <NavigationSubmenuItem label="Work Orders" />
          <NavigationSubmenuItem label="Capital Projects" />
        </NavigationSubmenuGroup>
      </NavigationSubmenu>
    </div>
  ),
};

/** A phone-sized page (384px) with the drawer open: the AppShell turns the menu into a drawer under `lg` (1024px). */
function DrawerPage({ submenu, settings }: { submenu?: string; settings?: boolean }) {
  return (
    <div className="flex h-height50 justify-center bg-surface-muted p-xxl">
      <div className="h-full w-96 max-w-full overflow-hidden rounded-2xl border border-line">
        <AppShell
          defaultMenuOpen
          navigation={<PortalNavigation defaultSubmenu={submenu} defaultSettings={settings} />}
          header={<PageHeader title={settings ? 'Units' : 'Portfolio Overview'} backTitle={settings ? 'Mapping' : undefined} />}
        >
          <div className="h-height40 rounded-xl bg-surface-muted" />
        </AppShell>
      </div>
    </div>
  );
}

/**
 * Drawer (narrow screens): in an `AppShell` under `lg` (1024px) the menu leaves the page and the page header shows a
 * menu button in place of the logo. The button opens the menu as a drawer over the page with a backdrop: the logo
 * and a close button on top, the menu always expanded, no Collapse Menu. Opening a page closes it.
 */
export const Drawer: Story = {
  render: () => <DrawerPage />,
};

/** In the drawer a dashboard submenu covers the menu instead of opening beside it; Back to Menu returns. */
export const DrawerSubmenu: Story = {
  render: () => <DrawerPage submenu="financial" />,
};

/** The Settings menu in the drawer: Back to Menu on the left, the close button on the right. */
export const DrawerSettings: Story = {
  render: () => <DrawerPage settings />,
};
