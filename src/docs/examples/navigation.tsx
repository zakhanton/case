// Example main navigation of the portal for the Navigation stories: menu items, dashboard lists and the
// Settings menu.
import { useState, type ReactNode } from 'react';
import { Button, IconButton } from '../../components/Button';
import { Icon, type IconName } from '../../components/Icon';
import { useShellLayout } from '../../lib/shellLayout';
import {
  Navigation,
  NavigationBack,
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
} from '../../components/Navigation';

/** The product logo mark, height2 (32px): the collapsed menu. */
export function LogoMark() {
  return <Icon name="logo" size={32} />;
}

/** The product logo with its name, height2 (32px) tall: the expanded menu. */
export function LogoFull() {
  return <Icon name="logo-full" size={32} />;
}

export const PRODUCT_NAME = 'symmetRE';

interface MenuItem {
  id: string;
  icon: IconName;
  label: string;
  count?: number;
  tag?: string;
}

/** Dashboard types: each opens a submenu with its dashboards. */
export const dashboardTypes: MenuItem[] = [
  { id: 'portfolio', icon: 'bag', label: 'Portfolio' },
  { id: 'object', icon: '3d-box', label: 'Object' },
  { id: 'financial', icon: 'money', label: 'Financial' },
  { id: 'compare', icon: 'chart', label: 'Compare' },
];

export const mainGroups: { label: string; items: MenuItem[] }[] = [
  {
    label: 'Reports',
    items: [
      { id: 'workspaces', icon: 'folders-group', label: 'Workspaces' },
      { id: 'templates', icon: 'file-dock', label: 'Templates' },
    ],
  },
  {
    label: 'Budgets & Forecasts',
    items: [
      { id: 'development', icon: 'subttasks', label: 'Development' },
      { id: 'underwriting', icon: 'book-check', label: 'Underwriting' },
      { id: 'operational', icon: 'wallet-alt', label: 'Operational' },
      { id: 'forecasting', icon: 'time-progress', label: 'Forecasting' },
    ],
  },
  {
    label: 'Partner Portal',
    items: [
      { id: 'partner-assets', icon: 'building', label: 'Assets' },
      { id: 'funds', icon: 'bubble', label: 'Funds' },
      { id: 'capital', icon: 'pyramid-chart', label: 'Capital' },
      { id: 'documents', icon: 'file', label: 'Documents' },
    ],
  },
];

export const settingsGroups: { label: string; items: MenuItem[] }[] = [
  {
    label: 'Mapping',
    items: [
      { id: 'map-financial', icon: 'money', label: 'Financial' },
      { id: 'unit-types', icon: 'layers', label: 'Unit Types' },
      { id: 'market-data', icon: 'globe', label: 'Market Data' },
      { id: 'units', icon: 'widget', label: 'Units' },
      { id: 'move-out', icon: 'sign-out-squre', label: 'Move Out Reasons' },
      { id: 'charge-codes', icon: 'ticket', label: 'Charge Codes' },
    ],
  },
  {
    label: 'User Management',
    items: [
      { id: 'members', icon: 'group', label: 'Members' },
      { id: 'tags', icon: 'lable', label: 'Tags' },
      { id: 'roles', icon: 'user', label: 'Roles' },
    ],
  },
  {
    label: 'Builders',
    items: [
      { id: 'dashboards', icon: 'darhboard', label: 'Dashboards' },
      { id: 'report-templates', icon: 'file-dock', label: 'Report Templates' },
      { id: 'widgets', icon: 'widget-alt', label: 'Widget Configurations' },
      { id: 'tables', icon: 'table', label: 'Tables', tag: 'Legacy' },
      { id: 'formulas', icon: 'database-1', label: 'Formulas & Variables' },
      { id: 'manual-variables', icon: 'pen', label: 'Manual Variables' },
    ],
  },
  {
    label: 'Data',
    items: [
      { id: 'connections', icon: 'link', label: 'Connections' },
      { id: 'periods', icon: 'calendar', label: 'Periods' },
      { id: 'segments', icon: 'pie-chart', label: 'Segments' },
      { id: 'legal-entities', icon: 'group-share', label: 'Legal Entities' },
    ],
  },
  {
    label: 'Features',
    items: [
      { id: 'syncing', icon: 'refresh', label: 'Syncing' },
      { id: 'ai-data', icon: 'lock', label: 'AI Data Controls' },
      { id: 'thresholds', icon: 'target', label: 'Thresholds' },
      { id: 'non-revenue', icon: 'view-hide', label: 'Non-Revenue Units' },
    ],
  },
];

const dashboardNames = ['Op Budget', 'Summary', 'Detailed', 'Proxy Variance', 'Income Statement', 'Financial Covenant', 'FCF (Detailed)'];

/** Dashboard groups of one type: a standard group (product logo icon) and a custom one. */
export const dashboardGroups = (type: string) => [
  { id: `${type}-standard`, icon: 'logo' as IconName, label: 'Variance', dashboards: dashboardNames },
  { id: `${type}-custom`, icon: 'darhboard' as IconName, label: 'Variance (Custom)', dashboards: dashboardNames },
];

export interface PortalNavigationProps {
  /** Start collapsed. */
  defaultCollapsed?: boolean;
  /** Dashboard type whose submenu starts open: `portfolio`, `object`, `financial` or `compare`. */
  defaultSubmenu?: string;
  /** Start in the Settings menu. */
  defaultSettings?: boolean;
  /** Id of the page open at first. Default `operational`, in the Settings menu `units`. */
  defaultPage?: string;
  /** Id of the open page (controlled): a flow of pages that share the menu. */
  page?: string;
  /** Called with the id of a menu item, for a flow: "alerts", "inbox" without its submenu. */
  onPageChange?: (id: string) => void;
  /** Collapsed or not (controlled), so the menu stays as it is from page to page. */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Counters of the Inbox and the Alert Station. 0: no counter. */
  counts?: { inbox: number; alerts: number };
  /**
   * The notifications: a `NavigationSubmenu` that opens from the Inbox item. `back` closes it (its `onClose`); `close`
   * also closes the drawer on a narrow screen, for a notification that opens a page. `defaultSubmenu="inbox"` starts
   * with it open.
   */
  inbox?: (menu: { back: () => void; close: () => void }) => ReactNode;
}

export interface MainNavigationProps extends PortalNavigationProps {
  /** Page next to the menu. */
  children?: ReactNode;
}

/**
 * The portal's main navigation, working: collapse and expand, dashboard submenus, the Settings menu with
 * "Back to Menu", current page highlight.
 */
export function MainNavigation({ children, ...rest }: MainNavigationProps) {
  return (
    <div className="flex h-height50 w-full bg-surface-muted">
      <PortalNavigation {...rest} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** The menu alone, for an `AppShell` `navigation` slot. */
export function PortalNavigation({
  defaultCollapsed = false,
  defaultSubmenu,
  defaultSettings = false,
  defaultPage = defaultSettings ? 'units' : 'operational',
  page,
  onPageChange,
  collapsed,
  onCollapsedChange,
  counts = { inbox: 4, alerts: 15 },
  inbox,
}: PortalNavigationProps) {
  const [settings, setSettings] = useState(defaultSettings);
  const [submenu, setSubmenu] = useState<string | undefined>(defaultSubmenu);
  const [own, setCurrent] = useState(defaultPage);
  const current = page ?? own;
  const [dashboard, setDashboard] = useState<string>();
  // In drawer mode (narrow AppShell), opening a page closes the drawer.
  const { setMenuOpen } = useShellLayout();

  const closeSubmenu = () => {
    setSubmenu(undefined);
    setMenuOpen(false);
  };
  const go = (id: string) => {
    setCurrent(id);
    onPageChange?.(id);
    setDashboard(undefined);
    setSubmenu(undefined);
    setMenuOpen(false);
  };
  const type = dashboardTypes.find((t) => t.id === submenu);

  const panel = type && (
    <NavigationSubmenu
      title={`${type.label} Dashboards`}
      onClose={() => setSubmenu(undefined)}
      actions={
        <>
          <IconButton icon="add-round" label="Add Dashboard" variant="primary" />
          <Button>Show All</Button>
        </>
      }
    >
      {dashboardGroups(type.id).map((group) => (
        <NavigationSubmenuGroup
          key={group.id}
          label={group.label}
          icon={group.icon}
        >
          {group.dashboards.map((name) => {
            const id = `${group.id}/${name}`;
            return (
              <NavigationSubmenuItem
                key={id}
                label={name}
                selected={dashboard === id}
                onClick={() => {
                  setDashboard(id);
                  setCurrent(type.id);
                  setSubmenu(undefined);
                  setMenuOpen(false);
                }}
              />
            );
          })}
        </NavigationSubmenuGroup>
      ))}
    </NavigationSubmenu>
  );

  const groups = settings ? settingsGroups : mainGroups;

  return (
    <Navigation
      collapsible={!settings}
      defaultCollapsed={defaultCollapsed}
      collapsed={collapsed}
      onCollapsedChange={onCollapsedChange}
      submenu={!settings && (submenu === 'inbox' && inbox ? inbox({ back: () => setSubmenu(undefined), close: closeSubmenu }) : panel)}
    >
      <NavigationHeader>
        {settings ? (
          <NavigationBack
            onClick={() => {
              setSettings(false);
              setCurrent('operational');
            }}
          />
        ) : (
          <NavigationBrand logo={<LogoMark />} fullLogo={<LogoFull />} name={PRODUCT_NAME} />
        )}
      </NavigationHeader>
      <NavigationContent>
        {!settings && (
          <NavigationGroup>
            <NavigationItem icon="search" label="Search" />
          </NavigationGroup>
        )}
        {!settings && (
          <NavigationGroup label="Dashboards">
            {dashboardTypes.map((t) => (
              <NavigationItem
                key={t.id}
                icon={t.icon}
                label={t.label}
                submenu
                expanded={submenu === t.id}
                selected={current === t.id}
                onClick={() => setSubmenu(submenu === t.id ? undefined : t.id)}
              />
            ))}
          </NavigationGroup>
        )}
        {groups.map((group) => (
          <NavigationGroup key={group.label} label={group.label}>
            {group.items.map((item) => (
              <NavigationItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                tag={item.tag}
                selected={current === item.id}
                onClick={() => go(item.id)}
              />
            ))}
          </NavigationGroup>
        ))}
      </NavigationContent>
      {/* The bottom part belongs to the main menu only; "Back to Menu" brings it back. */}
      {!settings && (
        <NavigationFooter>
          <NavigationItem
            icon="message"
            label="Inbox"
            count={counts.inbox || undefined}
            countVariant="accent"
            submenu={!!inbox}
            expanded={inbox ? submenu === 'inbox' : undefined}
            selected={current === 'inbox'}
            onClick={() => (inbox ? setSubmenu(submenu === 'inbox' ? undefined : 'inbox') : go('inbox'))}
          />
          <NavigationItem icon="done-round" label="Reviews" selected={current === 'reviews'} onClick={() => go('reviews')} />
          <NavigationItem
            icon="bell"
            label="Alert Station"
            count={counts.alerts || undefined}
            countVariant="warning"
            selected={current === 'alerts'}
            onClick={() => go('alerts')}
          />
          <NavigationItem
            icon="setting-line"
            label="Settings"
            onClick={() => {
              // Switches the menu to Settings; a drawer stays open on it.
              setSettings(true);
              setCurrent('units');
              setSubmenu(undefined);
            }}
          />
          <NavigationItem icon="question" label="Help Center" />
          <NavigationUser name="Jordan Davis" role="Portfolio manager" />
          <NavigationCollapse />
        </NavigationFooter>
      )}
    </Navigation>
  );
}
