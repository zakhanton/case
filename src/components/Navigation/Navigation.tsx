import {
  createContext,
  useContext,
  useEffect,
  useState,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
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
}

const NavigationContext = createContext<NavigationContextValue>({ collapsed: false, setCollapsed: () => {} });

/** `collapsed` state of the closest `Navigation`, and a setter that goes through its `onCollapsedChange`. */
export const useNavigation = () => useContext(NavigationContext);

export interface NavigationProps extends HTMLAttributes<HTMLElement> {
  /** Icon-only rail (`true`) or full menu with labels (`false`). Controlled; leave out to let the menu manage it. */
  collapsed?: boolean;
  /** Initial state when `collapsed` is not set. Default `false`. */
  defaultCollapsed?: boolean;
  /** Called by `NavigationCollapse` (and anything else that calls `useNavigation().setCollapsed`). */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** A `NavigationSubmenu`, shown as a panel beside the menu, over the page. */
  submenu?: ReactNode;
  /** `NavigationHeader`, `NavigationContent` and `NavigationFooter`, in that order. */
  children?: ReactNode;
}

/**
 * Main navigation of the portal: a full-height column on the left of the page with a header (logo or
 * "Back to Menu"), a scrolling list of grouped items and a fixed bottom part. Expanded it is `width15`
 * (240px) with labels; collapsed it is an icon-only rail.
 */
export function Navigation({
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  submenu,
  className,
  children,
  ...rest
}: NavigationProps) {
  const [own, setOwn] = useState(defaultCollapsed);
  const collapsed = collapsedProp ?? own;
  const setCollapsed = (next: boolean) => {
    if (collapsedProp === undefined) setOwn(next);
    onCollapsedChange?.(next);
  };
  return (
    <NavigationContext.Provider value={{ collapsed, setCollapsed }}>
      <nav
        data-slot="navigation"
        data-collapsed={collapsed || undefined}
        aria-label="Main"
        {...rest}
        className={clsx('relative flex h-full shrink-0 flex-col border-r border-line bg-surface', !collapsed && 'w-width15', className)}
      >
        {children}
        {submenu && <div className="absolute top-0 left-full z-30 flex h-full">{submenu}</div>}
      </nav>
    </NavigationContext.Provider>
  );
}

/** Top of the menu, `height4` (64px) tall: a `NavigationBrand`, or a `NavigationBack` in a section menu such as Settings. */
export function NavigationHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="navigation-header" {...rest} className={clsx('flex h-height4 shrink-0 items-center px-xl', className)} />;
}

export interface NavigationBrandProps extends HTMLAttributes<HTMLDivElement> {
  /** The logo mark, `height2` (32px) square. Shown alone when the menu is collapsed. */
  logo: ReactNode;
  /** Product name next to the mark: Header 5. Hidden when collapsed. */
  name: string;
}

/** Logo mark and product name. */
export function NavigationBrand({ logo, name, className, ...rest }: NavigationBrandProps) {
  const { collapsed } = useNavigation();
  return (
    <div {...rest} className={clsx('flex min-w-0 items-center gap-l', className)}>
      <span className="flex size-height2 shrink-0 items-center justify-center">{logo}</span>
      {collapsed ? <span className="sr-only">{name}</span> : <span className="truncate text-h5 text-on-surface">{name}</span>}
    </div>
  );
}

export interface NavigationBackProps {
  /** Default "Back to Menu". */
  label?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

/** Leaves a section menu (Settings) for the main menu: outline `s` button; an outline icon button when collapsed. */
export function NavigationBack({ label = 'Back to Menu', onClick }: NavigationBackProps) {
  const { collapsed } = useNavigation();
  if (collapsed) {
    return (
      <div className="flex w-height2 justify-center">
        <Tooltip content={label} placement="right" portal>
          <IconButton icon="expand-left" label={label} size="s" onClick={onClick} />
        </Tooltip>
      </div>
    );
  }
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
   * Section name, sentence case (Body S, `on-surface-muted`), in a `height1-5` (24px) row.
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

/** The fixed bottom part: never scrolls, separated from the content by a 1px `line` stroke. */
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
  const { collapsed, setCollapsed } = useNavigation();
  return (
    <NavigationItem
      icon={collapsed ? 'arrow-right-long' : 'arrow-left-long'}
      label={collapsed ? expandLabel : collapseLabel}
      onClick={() => setCollapsed(!collapsed)}
    />
  );
}

export interface NavigationSubmenuProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Panel title, Title Case: "Financial Dashboards". Header 4. */
  title: string;
  /** Close button and Escape. */
  onClose?: () => void;
  /** Buttons under the header: primary add `IconButton` and outline "Show All" `Button`, size `m`. */
  actions?: ReactNode;
  /** `NavigationSubmenuGroup`s. */
  children?: ReactNode;
}

/**
 * Panel beside the menu that lists the dashboards of one type. Opens on a click on a dashboard type
 * (an item with `submenu`); `width15` (240px), full height, over the page. No shadow: a 1px `line`
 * vertical divider separates it from the menu, another closes its right edge.
 */
export function NavigationSubmenu({ title, onClose, actions, className, children, ...rest }: NavigationSubmenuProps) {
  const { ref, shades, update } = useScrollShades();
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-label={title}
      data-slot="navigation-submenu"
      {...rest}
      className={clsx('flex h-full w-width15 flex-col border-x border-line bg-surface', className)}
    >
      <div className="flex h-height4 shrink-0 items-center gap-l border-b border-line pr-xl pl-xxl">
        <h2 className="min-w-0 flex-1 truncate text-h4 text-on-surface">{title}</h2>
        <IconButton icon="close-round" label="Close" variant="ghost" size="s" onClick={onClose} />
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <div ref={ref} onScroll={update} className="flex min-h-0 flex-1 flex-col gap-xl overflow-y-auto p-xl">
          {actions && <div className="flex items-center gap-l">{actions}</div>}
          {children}
        </div>
        <ScrollShade edge="top" show={shades.start} className="from-surface" />
        <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
      </div>
    </div>
  );
}

export interface NavigationSubmenuGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Group name: Body M, `on-surface-muted`. */
  label: string;
  /** Icon before the name, `on-surface-muted`. */
  icon?: IconName;
  /** Group is a favorite: star turns `ghost-action`. Shows the star button when set (`true` or `false`). */
  favorite?: boolean;
  onFavoriteChange?: (favorite: boolean) => void;
}

/** A group of dashboards in a submenu: muted heading with an optional star toggle, then `NavigationSubmenuItem`s. */
export function NavigationSubmenuGroup({
  label,
  icon,
  favorite,
  onFavoriteChange,
  className,
  children,
  ...rest
}: NavigationSubmenuGroupProps) {
  return (
    <div role="group" aria-label={label} {...rest} className={clsx('flex flex-col', className)}>
      <div className="flex h-height2 items-center gap-l px-l text-on-surface-muted">
        {icon && <Icon name={icon} />}
        <span className="min-w-0 flex-1 truncate text-body-m">{label}</span>
        {favorite !== undefined && (
          <IconButton
            icon="star"
            label={favorite ? 'Remove From Favorites' : 'Add to Favorites'}
            variant={favorite ? 'ghost-action' : 'ghost'}
            size="s"
            aria-pressed={favorite}
            onClick={() => onFavoriteChange?.(!favorite)}
          />
        )}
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
