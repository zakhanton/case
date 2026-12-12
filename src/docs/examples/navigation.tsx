// Example main navigation of the portal for the Navigation stories: menu items, dashboard lists and the
// Settings menu. The logo and product name are neutral placeholders.
import { useState, type ReactNode } from 'react';
import { Button, IconButton } from '../../components/Button';
import { Icon, type IconName } from '../../components/Icon';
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

/** Placeholder logo mark: a `primary` tile with a box icon. */
export function LogoMark() {
  return (
    <span className="flex size-height2 items-center justify-center rounded-lg bg-primary text-on-primary">
      <Icon name="3d-box" size={20} />
    </span>
  );
}

export const PRODUCT_NAME = 'Estate Portal';

interface MenuItem {
  id: string;
  icon: IconName;
  label: string;
  count?: number;
  tag?: string;
}

/** Dashboard types: each opens a submenu with its dashboards. */
export const dashboardTypes: MenuItem[] = [
  { id: 'portfolio', icon: 'bag', label: 'Portfolio', count: 11 },
  { id: 'asset', icon: '3d-box', label: 'Asset', count: 13 },
  { id: 'financial', icon: 'money', label: 'Financial', count: 2 },
  { id: 'compare', icon: 'chart', label: 'Compare', count: 2 },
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
    label: 'Budgets & forecasts',
    items: [
      { id: 'development', icon: 'tie', label: 'Development' },
      { id: 'underwriting', icon: 'book-check', label: 'Underwriting' },
      { id: 'operational', icon: 'table', label: 'Operational' },
      { id: 'forecasting', icon: 'time-progress', label: 'Forecasting' },
    ],
  },
  {
    label: 'Partner portal',
    items: [
      { id: 'partner-assets', icon: 'home', label: 'Assets' },
      { id: 'funds', icon: 'wallet', label: 'Funds' },
      { id: 'capital', icon: 'database', label: 'Capital' },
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
    label: 'User management',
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
      { id: 'formulas', icon: 'percent', label: 'Formulas & Variables' },
      { id: 'manual-variables', icon: 'pen', label: 'Manual Variables' },
    ],
  },
  {
    label: 'Data',
    items: [
      { id: 'connections', icon: 'link', label: 'Connections' },
      { id: 'periods', icon: 'calendar', label: 'Periods' },
      { id: 'segments', icon: 'pie-chart', label: 'Segments' },
      { id: 'legal-entities', icon: 'structure', label: 'Legal Entities' },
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

/** Dashboard groups of one type: a standard group and a custom one. */
export const dashboardGroups = (type: string) => [
  { id: `${type}-standard`, icon: 'darhboard' as IconName, label: 'Variance', dashboards: dashboardNames },
  { id: `${type}-custom`, icon: 'widget-alt' as IconName, label: 'Variance (custom)', dashboards: dashboardNames },
];

export interface MainNavigationProps {
  /** Start collapsed. */
  defaultCollapsed?: boolean;
  /** Dashboard type whose submenu starts open: `portfolio`, `asset`, `financial` or `compare`. */
  defaultSubmenu?: string;
  /** Start in the Settings menu. */
  defaultSettings?: boolean;
  /** Page next to the menu. */
  children?: ReactNode;
}

/**
 * The portal's main navigation, working: collapse and expand, dashboard submenus, the Settings menu with
 * "Back to Menu", current page highlight.
 */
export function MainNavigation({ defaultCollapsed = false, defaultSubmenu, defaultSettings = false, children }: MainNavigationProps) {
  const [settings, setSettings] = useState(defaultSettings);
  const [submenu, setSubmenu] = useState<string | undefined>(defaultSubmenu);
  const [current, setCurrent] = useState(defaultSettings ? 'units' : 'operational');
  const [dashboard, setDashboard] = useState<string>();
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});

  const go = (id: string) => {
    setCurrent(id);
    setDashboard(undefined);
    setSubmenu(undefined);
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
          favorite={Boolean(favorites[group.id])}
          onFavoriteChange={(on) => setFavorites((f) => ({ ...f, [group.id]: on }))}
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
    <div className="flex h-height50 w-full bg-surface-muted">
      <Navigation defaultCollapsed={defaultCollapsed} submenu={!settings && panel}>
        <NavigationHeader>
          {settings ? (
            <NavigationBack
              onClick={() => {
                setSettings(false);
                setCurrent('operational');
              }}
            />
          ) : (
            <NavigationBrand logo={<LogoMark />} name={PRODUCT_NAME} />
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
                  count={t.count}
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
        <NavigationFooter>
          <NavigationItem icon="message" label="Inbox" count={4} notify selected={current === 'inbox'} onClick={() => go('inbox')} />
          <NavigationItem icon="done-round" label="Reviews" selected={current === 'reviews'} onClick={() => go('reviews')} />
          <NavigationItem
            icon="bell"
            label="Alert Station"
            count={15}
            countVariant="warning"
            selected={current === 'alerts'}
            onClick={() => go('alerts')}
          />
          <NavigationItem
            icon="setting-line"
            label="Settings"
            selected={settings}
            onClick={() => {
              setSettings(true);
              go('units');
            }}
          />
          <NavigationUser name="Jordan Davis" role="Portfolio manager" />
          <NavigationItem icon="question" label="Help Center" />
          <NavigationCollapse />
        </NavigationFooter>
      </Navigation>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
