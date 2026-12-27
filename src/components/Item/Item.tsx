import { useContext, type ButtonHTMLAttributes, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';
import { InsideItemLabel, ItemGroupVariant, ItemVariantContext } from './context';

/**
 * `single`: one text line, fixed height (height2, 32px).
 * `double`: two text lines, fixed height (height3, 48px); each line truncates when it doesn't fit.
 * `multiline`: two texts, flexible height; both wrap onto as many lines as they need.
 */
export type ItemVariant = 'single' | 'double' | 'multiline';
export const itemVariants: ItemVariant[] = ['single', 'double', 'multiline'];
export type ItemElement = 'div' | 'a' | 'button' | 'label';

export interface ItemProps extends HTMLAttributes<HTMLElement> {
  /**
   * Text layout: `single` (1 line, fixed height), `double` (2 lines, fixed height, truncated) or
   * `multiline` (2 texts, flexible height, wrapping). Inside an `ItemGroup` the group's variant is used,
   * so one list never mixes variants.
   */
  variant?: ItemVariant;
  /**
   * Element to render. `div` (default) is static. `a` (with `href`) and `button` are clickable.
   * `label` wraps a `Checkbox`, `RadioButton` or `Switch` in `ItemMedia` or `ItemActions`, so a click
   * anywhere on the item toggles it. Clickable items get hover and pressed backgrounds.
   */
  as?: ItemElement;
  /** Link target, with `as="a"`. */
  href?: string;
  /** Selected or current item: `surface-accent` background, no hover. */
  selected?: boolean;
  /** Dimmed text and no hover; a `button` item is disabled. */
  disabled?: boolean;
  children?: ReactNode;
}

const layouts: Record<ItemVariant, string> = {
  single: 'h-height2 items-center',
  double: 'h-height3 items-center',
  multiline: 'min-h-height3 items-start py-m',
};

/**
 * A row in a list: optional media, one or two lines of text, optional actions. Based on shadcn/ui Item.
 * Compose it from `ItemMedia`, `ItemContent` (`ItemTitle`, `ItemDescription`) and `ItemActions`;
 * list items in an `ItemGroup`, which sets one variant for all of them.
 */
export function Item({
  variant: own = 'single',
  as = 'div',
  selected = false,
  disabled = false,
  className,
  children,
  ...rest
}: ItemProps) {
  const groupVariant = useContext(ItemGroupVariant);
  const variant = groupVariant ?? own;
  const Comp = as as ElementType;
  const clickable = as !== 'div' || rest.onClick !== undefined;
  const element = (
    <Comp
      data-slot="item"
      data-variant={variant}
      role={as === 'div' && groupVariant ? 'listitem' : undefined}
      type={as === 'button' ? 'button' : undefined}
      disabled={as === 'button' ? disabled : undefined}
      aria-disabled={disabled && as !== 'button' ? true : undefined}
      aria-current={selected && as === 'a' ? true : undefined}
      {...rest}
      className={clsx(
        'group/item relative flex w-full shrink-0 gap-l rounded-md px-l text-left text-body-m transition-colors outline-none',
        'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-line-accent',
        layouts[variant],
        selected && 'bg-surface-accent',
        disabled
          ? 'cursor-not-allowed text-on-surface-disabled'
          : clsx(
              'text-on-surface',
              clickable && 'cursor-pointer',
              clickable && !selected && 'hover:bg-ghost-hover active:bg-ghost-pressed',
            ),
        className,
      )}
    >
      <ItemVariantContext.Provider value={variant}>{children}</ItemVariantContext.Provider>
    </Comp>
  );
  return as === 'label' ? <InsideItemLabel.Provider value>{element}</InsideItemLabel.Provider> : element;
}

export type ItemMediaVariant = 'default' | 'icon' | 'image' | 'avatar';

export interface ItemMediaProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `default`: the content as is (a 16px `Icon` in `on-surface-muted`, a `Checkbox`, a `RadioButton`).
   * `icon`: a height2 (32px) tile with a `line` stroke on `surface-muted` around a 16px `Icon`.
   * `image`: a height2 (32px) `Image` (photo cropped to fill, or its placeholder), `rounded-sm`.
   * `avatar`: an `Avatar`, `xs` in `single` items, `m` in `double` and `multiline` items.
   * `icon` and `image` only fit `double` and `multiline` items.
   */
  variant?: ItemMediaVariant;
}

const media: Record<ItemMediaVariant, string> = {
  default: 'text-on-surface-muted',
  icon: 'size-height2 rounded-sm border border-line bg-surface-muted text-on-surface',
  image: 'size-height2 [&>[data-slot=image]]:size-full',
  avatar: '',
};

/** Leading media: icon, icon tile, image, avatar or selection control. In a `multiline` item it sits at the top. */
export function ItemMedia({ variant = 'default', className, ...rest }: ItemMediaProps) {
  const multiline = useContext(ItemVariantContext) === 'multiline';
  return (
    <div
      data-slot="item-media"
      {...rest}
      className={clsx(
        'flex shrink-0 items-center justify-center',
        // Lines are 20px, a default media 16px: 2px down to center it on the first line.
        multiline && variant === 'default' && 'h-height1-25',
        media[variant],
        className,
      )}
    />
  );
}

/** Text column. Takes the free width; a second `ItemContent` after it (e.g. a value) fits its content. */
export function ItemContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="item-content"
      {...rest}
      className={clsx('flex min-w-0 flex-1 flex-col [&+[data-slot=item-content]]:flex-none', className)}
    />
  );
}

/** First text line: Body M, regular weight, sentence case. Truncates in `single` and `double` items, wraps in `multiline`. */
export function ItemTitle({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const multiline = useContext(ItemVariantContext) === 'multiline';
  return (
    <div
      data-slot="item-title"
      {...rest}
      className={clsx('min-w-0 text-body-m', multiline ? 'break-words' : 'truncate', className)}
    />
  );
}

/**
 * Second text line, `double` and `multiline` items only: Body S, `on-surface-muted`.
 * Truncates in `double` items, wraps in `multiline`.
 */
export function ItemDescription({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  const multiline = useContext(ItemVariantContext) === 'multiline';
  return (
    <p
      data-slot="item-description"
      {...rest}
      className={clsx(
        'min-w-0 text-body-s text-on-surface-muted group-aria-disabled/item:text-on-surface-disabled group-disabled/item:text-on-surface-disabled',
        multiline ? 'break-words' : 'truncate',
        className,
      )}
    />
  );
}

export interface ItemTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name: the item's title. */
  'aria-label': string;
}

/**
 * Makes a whole `div` item one button while its `ItemActions` hold controls of their own (a favorite toggle): an
 * invisible button stretched over the item, under the actions. Put it first in the item and set `onClick` on the
 * `Item`, which also gives it the hover and pressed backgrounds.
 */
export function ItemTrigger({ className, ...rest }: ItemTriggerProps) {
  return (
    <button
      type="button"
      data-slot="item-trigger"
      {...rest}
      className={clsx(
        'absolute inset-0 cursor-pointer rounded-md outline-none focus-visible:outline-2 focus-visible:outline-line-accent',
        className,
      )}
    />
  );
}

/** Trailing controls: icon buttons, badges, a switch, a chevron. In a `multiline` item they sit at the top. */
export function ItemActions({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const multiline = useContext(ItemVariantContext) === 'multiline';
  return (
    <div
      data-slot="item-actions"
      {...rest}
      // `relative`: above an `ItemTrigger`.
      className={clsx('relative flex shrink-0 items-center gap-l', multiline && 'h-height1-25', className)}
    />
  );
}

export interface ItemPinProps {
  /** On: the item is pinned. */
  pinned: boolean;
  /** Called with the new state on click. The click does not reach the item. */
  onChange: (pinned: boolean) => void;
}

/**
 * Pin toggle in `ItemActions`: a size `s` `ghost` `IconButton` with `pin-1`. Off, it shows only while people hover the
 * item or reach it with the keyboard (always on a touch screen, which has no hover) and keeps its room. On, it always
 * shows, in `on-surface-accent`.
 */
export function ItemPin({ pinned, onChange }: ItemPinProps) {
  return (
    <IconButton
      data-slot="item-pin"
      icon="pin-1"
      label={pinned ? 'Unpin' : 'Pin'}
      variant="ghost"
      size="s"
      className={
        pinned
          ? // On the icon itself, so it stays while the button's hover and pressed colors apply.
            '*:text-on-surface-accent'
          : 'pointer-fine:opacity-0 pointer-fine:group-hover/item:opacity-100 pointer-fine:group-has-focus-visible/item:opacity-100'
      }
      onClick={(e) => {
        e.stopPropagation();
        onChange(!pinned);
      }}
    />
  );
}

export interface ItemGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Variant of every item in the list; one list never mixes variants. Default `single`. */
  variant?: ItemVariant;
}

/** A list of items (`role="list"`), all of one variant. */
export function ItemGroup({ variant = 'single', className, ...rest }: ItemGroupProps) {
  return (
    <ItemGroupVariant.Provider value={variant}>
      <div role="list" data-slot="item-group" {...rest} className={clsx('flex flex-col', className)} />
    </ItemGroupVariant.Provider>
  );
}

/**
 * Heading of one group when a list is split into groups (Periods and Values; legal entities by asset): Body S
 * medium, `on-surface-muted`, `px-l` like the item text, Title Case.
 * Put it before the group's `ItemGroup`, and an `ItemSeparator` before every group after the first.
 */
export function ItemGroupLabel({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="item-group-label"
      {...rest}
      className={clsx('truncate px-l pt-s pb-xs text-body-s font-medium text-on-surface-muted', className)}
    />
  );
}

/** 1px `line` divider between items. */
export function ItemSeparator({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      data-slot="item-separator"
      {...rest}
      className={clsx('h-px w-full shrink-0 bg-line', className)}
    />
  );
}
