import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import clsx from 'clsx';
import { popupIsOpen } from '../../lib/layers';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import { useShellLayout } from '../../lib/shellLayout';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button, IconButton } from '../Button';
import { dotBase, dotClasses } from '../Button/buttonStyles';
import { Icon, type IconName } from '../Icon';
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '../Item';
import { Tooltip } from '../Tooltip';

interface NavigationContextValue {
  collapsed: boolean;
  setCollapsed: (next: boolean) => void;
  /** The menu can switch between expanded and collapsed: not in a drawer or a section menu. */
  collapsible: boolean;
  /** The menu is a drawer over the page (an `AppShell` narrower than `lg`). */
  drawer: boolean;
}

const NavigationContext = createContext<NavigationContextValue>({ collapsed: false, setCollapsed: () => {}, collapsible: true, drawer: false });

/** `collapsed` state of the closest `Navigation`, a setter that goes through its `onCollapsedChange`, whether it can collapse, and whether it is a drawer. */
export const useNavigation = () => useContext(NavigationContext);

export interface NavigationProps extends HTMLAttributes<HTMLElement> {
  /** Icon-only rail (`true`) or full menu with labels (`false`). Controlled; leave out to let the menu manage it. */
  collapsed?: boolean;
  /** Initial state when `collapsed` is not set. Default `false`. */
  defaultCollapsed?: boolean;
  /**
   * `false` for section menus (Settings): always expanded, with no handle and no `NavigationCollapse`. The
   * collapsed state is kept for when the main menu is back. Default `true`, the main menu.
   */
  collapsible?: boolean;
  /** Called by a click on the menu's handle, by `NavigationCollapse` (and anything else that calls `useNavigation().setCollapsed`). */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** A `NavigationSubmenu`, shown as a panel beside the menu, over the page. */
  submenu?: ReactNode;
  /** `NavigationHeader`, `NavigationContent` and `NavigationFooter`, in that order. */
  children?: ReactNode;
}

/**
 * Main navigation of the portal: a full-height column on the left of the page with a header (logo or
 * "Back to Menu"), a scrolling list of grouped items and a fixed bottom part. Expanded it is `width20`
 * (320px) with labels; collapsed it is an icon-only rail. A click on the handle on its right stroke switches between the two.
 * Only the main menu collapses: section menus (Settings, `collapsible={false}`) are always expanded.
 *
 * In an `AppShell` narrower than `lg` (1024px) it is a drawer instead: hidden until the page header's menu button
 * opens it over the page, always expanded, with a close button in its header and no Collapse Menu.
 */
export function Navigation({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  collapsible = true,
  onCollapsedChange,
  submenu,
  className,
  children,
  ...rest
}: NavigationProps) {
  const [own, setOwn] = useState(defaultCollapsed);
  const { drawer, menuOpen } = useShellLayout();
  // A drawer and a section menu are always expanded; the rail state is kept for the main menu on a wide page.
  const fixed = drawer || !collapsible;
  const collapsed = fixed ? false : (collapsedProp ?? own);
  const setCollapsed = (next: boolean) => {
    if (collapsedProp === undefined) setOwn(next);
    onCollapsedChange?.(next);
  };
  // A controlled menu without `onCollapsedChange` can't change, so it has no handle.
  const canToggle = !fixed && (collapsedProp === undefined || onCollapsedChange !== undefined);
  return (
    <NavigationContext.Provider value={{ collapsed, setCollapsed, collapsible: !fixed, drawer }}>
      <nav
        data-slot="navigation"
        data-collapsed={collapsed || undefined}
        data-drawer={drawer || undefined}
        aria-label="Main"
        {...rest}
        className={clsx(
          'flex h-full shrink-0 flex-col border-r border-line bg-surface',
          drawer
            ? ['absolute inset-y-0 left-0 z-40 w-width20 max-w-full transition-all', !menuOpen && 'invisible -translate-x-full']
            : ['relative', !collapsed && 'w-width20'],
          className,
        )}
      >
        {children}
        {submenu && (
          // In a drawer there is no room beside the menu: the submenu covers it, with Back to Menu.
          <div className={clsx('absolute z-30 flex', drawer ? 'inset-0' : 'top-0 left-full h-full')}>{submenu}</div>
        )}
        {canToggle && <NavigationHandle />}
      </nav>
    </NavigationContext.Provider>
  );
}

/**
 * The handle on the menu's right stroke, level with the logo: a click collapses or expands the menu (no dragging).
 * It looks like the handle of a table's pinned column: a small `line-strong` grip that turns `line-accent` on hover
 * and keyboard focus. Only the grip reacts, in a 24px tall, 12px wide hit area; the rest of the edge is not a control.
 */
function NavigationHandle() {
  const { collapsed, setCollapsed } = useNavigation();
  const label = collapsed ? 'Expand Menu' : 'Collapse Menu';
  return (
    <button
      type="button"
      data-slot="navigation-handle"
      aria-label={label}
      aria-expanded={!collapsed}
      title={label}
      onClick={() => setCollapsed(!collapsed)}
      className={clsx(
        // top-height2: the middle of the height4 header row.
        'group/handle absolute top-height2 left-full z-30 -ml-s flex h-height1-5 w-xl -translate-y-1/2 items-center pl-s outline-none',
        collapsed ? 'cursor-e-resize' : 'cursor-w-resize',
      )}
    >
      <span className="h-height1 w-xs rounded-full bg-line-strong transition-colors group-hover/handle:bg-line-accent group-focus-visible/handle:bg-line-accent" />
    </button>
  );
}

/**
 * Top of the menu, `height4` (64px) tall: a `NavigationBrand`, or a `NavigationBack` in a section menu such as Settings.
 * In a drawer it adds a ghost `m` close button at the right ("Close Menu"), which gets the focus when the drawer opens.
 */
export function NavigationHeader({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const { drawer, setMenuOpen } = useShellLayout();
  return (
    <div data-slot="navigation-header" {...rest} className={clsx('flex h-height4 shrink-0 items-center gap-l px-xl', className)}>
      {children}
      {drawer && (
        <IconButton
          data-slot="navigation-close"
          icon="close-round"
          label="Close Menu"
          variant="ghost"
          className="ml-auto"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </div>
  );
}

export interface NavigationMenuButtonProps {
  /** Default "Open Menu". */
  label?: string;
  className?: string;
}

/**
 * Opens the menu drawer: a ghost `m` icon button with the `menu` icon. It takes the logo's place on narrow layouts,
 * first in the `PageHeader` (which adds it by itself). Renders nothing unless the closest `AppShell` is in drawer mode.
 */
export function NavigationMenuButton({ label = 'Open Menu', className }: NavigationMenuButtonProps) {
  const { drawer, menuOpen, setMenuOpen } = useShellLayout();
  if (!drawer) return null;
  return (
    <IconButton
      icon="menu"
      label={label}
      variant="ghost"
      aria-expanded={menuOpen}
      aria-haspopup="dialog"
      className={className}
      onClick={() => setMenuOpen(!menuOpen)}
    />
  );
}

export interface NavigationBrandProps extends HTMLAttributes<HTMLDivElement> {
  /** The logo mark, `height2` (32px) square. Shown alone when the menu is collapsed. */
  logo: ReactNode;
  /** Logo with the product name, `height2` (32px) tall, starting with the same mark. Shown when expanded. */
  fullLogo?: ReactNode;
  /** Product name. The accessible name; shown as Header 5 text next to the mark only without `fullLogo`. */
  name: string;
}

/** Logo: mark and name expanded, the mark alone in the same place collapsed. */
export function NavigationBrand({ logo, fullLogo, name, className, ...rest }: NavigationBrandProps) {
  const { collapsed } = useNavigation();
  return (
    <div role="img" aria-label={name} {...rest} className={clsx('flex min-w-0 items-center gap-l', className)}>
      {!collapsed && fullLogo ? (
        <span className="flex h-height2 shrink-0 items-center">{fullLogo}</span>
      ) : (
        <span className="flex size-height2 shrink-0 items-center justify-center">{logo}</span>
      )}
      {!collapsed && !fullLogo && <span className="truncate text-h5 text-on-surface">{name}</span>}
    </div>
  );
}

export interface NavigationBackProps {
  /** Default "Back to Menu". */
  label?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

/** Leaves a section menu (Settings) for the main menu: outline `s` button. Section menus are always expanded, so it has no collapsed form. */
export function NavigationBack({ label = 'Back to Menu', onClick }: NavigationBackProps) {
  return (
    <Button size="s" leadingIcon="expand-left" onClick={onClick}>
      {label}
    </Button>
  );
}

/**
 * The scrolling middle: `NavigationGroup`s. Shades mark items hidden past the top or bottom edge.
 * Collapsed too: the rail's tooltips are portaled, so the scroller does not clip them.
 */
export function NavigationContent({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const { ref, shades, update } = useScrollShades();
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div
        ref={ref}
        onScroll={update}
        data-slot="navigation-content"
        {...rest}
        className={clsx('flex min-h-0 flex-1 flex-col gap-xl px-xl pb-xl', 'overflow-y-auto', className)}
      >
        {children}
      </div>
      <ScrollShade edge="top" show={shades.start} className="from-surface" />
      <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
    </div>
  );
}

export interface NavigationGroupProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Section title, Title Case (Body S, `on-surface-muted`), in a `height1-5` (24px) row.
   * Collapsed, a 1px `line` divider takes its place in a row of the same height.
   */
  label?: string;
}

/** A section of items: Dashboards, Reports, Budgets & forecasts. */
export function NavigationGroup({ label, className, children, ...rest }: NavigationGroupProps) {
  const { collapsed } = useNavigation();
  return (
    <div role="group" aria-label={label} {...rest} className={clsx('flex flex-col', className)}>
      {label && (
        // Same height1-5 (24px) row in both states, so expanding keeps every item where it was.
        <div aria-hidden className="flex h-height1-5 shrink-0 items-center px-l">
          {collapsed ? (
            <span className="h-px w-height1 bg-line" />
          ) : (
            <span className="truncate text-body-s text-on-surface-muted">{label}</span>
          )}
        </div>
      )}
      {children}
    </div>
  );
}

export interface NavigationItemProps {
  /** Regular-style icon, by name from the Icons tab. */
  icon: IconName;
  /** Item name, Title Case. Collapsed, it shows as a tooltip on the right. */
  label: string;
  /** Number on the right, a `Badge` `xs`. */
  count?: number;
  /**
   * `default`: `secondary` counter, a plain total (no dot when collapsed).
   * `accent`: `accent-muted`, new or unread items (Inbox); collapsed, an `accent` dot.
   * `warning`: `warning-muted`, needs attention (Alert Station); collapsed, a `warning` dot.
   */
  countVariant?: 'default' | 'accent' | 'warning';
  /** Small `secondary` badge right after the label, e.g. "Legacy". Hidden when collapsed. */
  tag?: string;
  /** The item opens a `NavigationSubmenu`: shows a chevron and sets `aria-expanded`. */
  submenu?: boolean;
  /** With `submenu`: its panel is open. Highlights the item like `selected`. */
  expanded?: boolean;
  /** Current page: `surface-accent` background. */
  selected?: boolean;
  disabled?: boolean;
  /** Renders a link. Without it the item is a button. */
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
}

/** One row of the menu: icon, label, optional count, tag or submenu chevron. `height2` (32px) tall. */
export function NavigationItem({
  icon,
  label,
  count,
  countVariant = 'default',
  tag,
  submenu,
  expanded,
  selected,
  disabled,
  href,
  onClick,
}: NavigationItemProps) {
  const { collapsed } = useNavigation();
  const hasCount = count !== undefined && count > 0;
  const dot = hasCount && countVariant !== 'default' ? countVariant : undefined;
  const common = {
    as: href ? ('a' as const) : ('button' as const),
    href,
    onClick,
    disabled,
    selected: selected || expanded,
    'aria-expanded': submenu ? Boolean(expanded) : undefined,
    'aria-haspopup': submenu ? ('dialog' as const) : undefined,
  };
  if (collapsed) {
    return (
      <Tooltip content={label} placement="right" portal>
        {/* px-l around the 16px icon makes the item exactly height2 (32px) square. */}
        <Item {...common} variant="single" aria-label={hasCount ? `${label}, ${count}` : label}>
          <span className="relative flex shrink-0">
            <Icon name={icon} />
            {dot && <span aria-hidden className={clsx(dotBase, dotClasses[dot])} />}
          </span>
        </Item>
      </Tooltip>
    );
  }
  return (
    <Item {...common} variant="single">
      <span className="flex shrink-0">
        <Icon name={icon} />
      </span>
      <ItemContent>
        <span className="flex min-w-0 items-center gap-l">
          <ItemTitle>{label}</ItemTitle>
          {tag && <Badge label={tag} variant="secondary" size="xs" interactive={false} className="shrink-0" />}
        </span>
      </ItemContent>
      {(hasCount || submenu) && (
        <ItemActions>
          {hasCount &&
            (countVariant === 'default' ? (
              <Badge label={count} counter size="xs" />
            ) : (
              <Badge label={count} variant={`${countVariant}-muted`} size="xs" />
            ))}
          {submenu && <Icon name="expand-right" className="text-on-surface-muted" />}
        </ItemActions>
      )}
    </Item>
  );
}

/** The fixed bottom part of the main menu: never scrolls, separated from the content by a 1px `line` stroke. Leave it out of section menus (Settings). */
export function NavigationFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="navigation-footer"
      {...rest}
      className={clsx('flex shrink-0 flex-col border-t border-line px-xl pt-l pb-xl', className)}
    />
  );
}

export interface NavigationUserProps {
  /** Full name. Gives the avatar initials. */
  name: string;
  /** Role or organization under the name, sentence case. */
  role?: string;
  /** Photo URL for the avatar. */
  src?: string;
  /** Opens the profile menu. */
  onClick?: MouseEventHandler<HTMLElement>;
}

/**
 * The signed-in person: `Avatar` `s`, name and role, in a `double` item (`height3`). Collapsed, the avatar
 * alone in the same place, with the name as a tooltip. The avatar is centered where item icons are.
 */
export function NavigationUser({ name, role, src, onClick }: NavigationUserProps) {
  const { collapsed } = useNavigation();
  // -mx-s: the 24px avatar takes a 16px icon's place, centered on it, so the text lines up with item labels.
  const avatar = (
    <span className="-mx-s flex shrink-0">
      <Avatar name={name} src={src} size="s" />
    </span>
  );
  if (collapsed) {
    return (
      <Tooltip content={name} placement="right" portal>
        <Item as="button" variant="double" onClick={onClick} aria-label={name}>
          {avatar}
        </Item>
      </Tooltip>
    );
  }
  return (
    <Item as="button" variant="double" onClick={onClick}>
      {avatar}
      <ItemContent>
        <ItemTitle>{name}</ItemTitle>
        {role && <ItemDescription>{role}</ItemDescription>}
      </ItemContent>
    </Item>
  );
}

export interface NavigationCollapseProps {
  /** Default "Collapse Menu". */
  collapseLabel?: string;
  /** Default "Expand Menu". */
  expandLabel?: string;
}

/** Last item of the footer: collapses the menu to the rail, or expands it back. */
export function NavigationCollapse({ collapseLabel = 'Collapse Menu', expandLabel = 'Expand Menu' }: NavigationCollapseProps) {
  const { collapsed, setCollapsed, collapsible } = useNavigation();
  // A drawer and a section menu have no rail.
  if (!collapsible) return null;
  return (
    <NavigationItem
      icon={collapsed ? 'arrow-right-long' : 'arrow-left-long'}
      label={collapsed ? expandLabel : collapseLabel}
      onClick={() => setCollapsed(!collapsed)}
    />
  );
}

export interface NavigationSubmenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Accessible name of the panel, Title Case: "Financial Dashboards". Not shown: the panel has no header. */
  title: string;
  /** Close button and Escape. */
  onClose?: () => void;
  /** Buttons in the top row, left of the close button: primary add `IconButton` and outline "Show All" `Button`, size `m`. */
  actions?: ReactNode;
  /** `NavigationSubmenuGroup`s. */
  children?: ReactNode;
}

/**
 * Panel beside the menu that lists the dashboards of one type. Opens on a click on a dashboard type
 * (an item with `submenu`); `width20` (320px), full height, over the page. No shadow: a 1px `line`
 * vertical divider separates it from the menu, another closes its right edge.
 */
export function NavigationSubmenu({ title, onClose, actions, className, children, ...rest }: NavigationSubmenuProps) {
  const { ref, shades, update } = useScrollShades();
  const { drawer } = useNavigation();
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const latest = useRef(onClose);
  latest.current = onClose;
  // Closed without opening a page: the focus goes back to the menu item. That is the expanded one: a click on another
  // type switches the panel, so it need not be the one that opened it.
  const close = () => {
    const menu = panel.current?.closest('[data-slot="navigation"]');
    const item = menu?.querySelector<HTMLElement>('[aria-haspopup="dialog"][aria-expanded="true"]') ?? opener.current;
    latest.current?.();
    requestAnimationFrame(() => item?.focus({ preventScroll: true }));
  };
  const closeOnEscape = useRef(close);
  closeOnEscape.current = close;
  useEffect(() => {
    if (document.activeElement !== document.body) opener.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      // A popup opened from the panel closes first.
      if (e.key === 'Escape' && latest.current && !popupIsOpen()) closeOnEscape.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div
      ref={panel}
      role="dialog"
      aria-label={title}
      data-slot="navigation-submenu"
      {...rest}
      className={clsx('flex h-full flex-col bg-surface', drawer ? 'w-full' : 'w-width20 border-x border-line', className)}
    >
      {/* No header: one height4 row, level with the menu's logo, holds the actions and the close button. */}
      {drawer ? (
        // In a drawer the submenu covers the menu: Back to Menu on the left returns to it, the actions move right.
        <div className="flex h-height4 shrink-0 items-center gap-l px-xl">
          <NavigationBack onClick={close} />
          <div className="ml-auto flex items-center gap-l">{actions}</div>
        </div>
      ) : (
        <div className="flex h-height4 shrink-0 items-center gap-l px-xl">
          {actions}
          <IconButton icon="close-round" label="Close" variant="ghost" className="ml-auto" onClick={close} />
        </div>
      )}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={ref} onScroll={update} className="flex min-h-0 flex-1 flex-col gap-xl overflow-y-auto px-xl pb-xl">
          {children}
        </div>
        <ScrollShade edge="top" show={shades.start} className="from-surface" />
        <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
      </div>
    </div>
  );
}

export interface NavigationSubmenuGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Group title, Title Case: Body M, `on-surface-muted`. */
  label: string;
  /** Icon before the name, `on-surface-muted`. */
  icon?: IconName;
}

/** A group of dashboards in a submenu: muted heading (icon, name), then `NavigationSubmenuItem`s. */
export function NavigationSubmenuGroup({
  label,
  icon,
  className,
  children,
  ...rest
}: NavigationSubmenuGroupProps) {
  return (
    <div role="group" aria-label={label} {...rest} className={clsx('flex flex-col', className)}>
      <div className="flex h-height2 items-center gap-l px-l text-on-surface-muted">
        {icon && <Icon name={icon} />}
        <span className="min-w-0 flex-1 truncate text-body-m">{label}</span>
      </div>
      {children}
    </div>
  );
}

export interface NavigationSubmenuItemProps {
  /** Dashboard name, Title Case. */
  label: string;
  /** Open dashboard: `surface-accent` background. */
  selected?: boolean;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
}

/** A dashboard in a submenu group: a single-line `Item`, no icon. */
export function NavigationSubmenuItem({ label, selected, href, onClick }: NavigationSubmenuItemProps) {
  return (
    <Item as={href ? 'a' : 'button'} href={href} onClick={onClick} selected={selected} variant="single">
      <ItemContent>
        <ItemTitle>{label}</ItemTitle>
      </ItemContent>
    </Item>
  );
}
