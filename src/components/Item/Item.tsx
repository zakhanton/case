import { useContext, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { InsideItemGroup, InsideItemLabel } from './context';

export type ItemVariant = 'default' | 'outline' | 'muted';
export type ItemSize = 's' | 'm' | 'l';
export type ItemElement = 'div' | 'a' | 'button' | 'label';

export interface ItemProps extends HTMLAttributes<HTMLElement> {
  /** `default` transparent, `outline` 1px `line` stroke, `muted` `surface-muted` background. */
  variant?: ItemVariant;
  /**
   * `s` compact row (min height2) for popups, dropdowns and menus. `m` (default) for lists in modals and
   * drawers. `l` roomy, for standalone items and cards.
   */
  size?: ItemSize;
  /**
   * Element to render. `div` (default) is static. `a` (with `href`) and `button` are clickable.
   * `label` wraps a `Checkbox`, `RadioButton` or `Switch` in `ItemMedia` or `ItemActions`, so a click
   * anywhere on the item toggles it. Clickable items get hover and pressed backgrounds.
   */
  as?: ItemElement;
  /** Link target, with `as="a"`. */
  href?: string;
  /** Selected or current item: `surface-accent` background (`line-accent` stroke on `outline`), no hover. */
  selected?: boolean;
  /** Dimmed text and no hover; a `button` item is disabled. */
  disabled?: boolean;
  children?: ReactNode;
}

const sizes: Record<ItemSize, string> = {
  s: 'min-h-height2 gap-l px-l py-m',
  m: 'gap-xl p-l',
  l: 'gap-xxl p-xxl',
};

const variants: Record<ItemVariant, string> = {
  default: 'border-transparent bg-transparent',
  outline: 'border-line bg-transparent',
  muted: 'border-transparent bg-surface-muted',
};

/**
 * A row of content: optional media, a title and description, optional actions. Based on shadcn/ui Item.
 * Compose it from `ItemMedia`, `ItemContent` (`ItemTitle`, `ItemDescription`), `ItemActions`,
 * `ItemHeader` and `ItemFooter`; group items in an `ItemGroup`.
 */
export function Item({
  variant = 'default',
  size = 'm',
  as = 'div',
  selected = false,
  disabled = false,
  className,
  children,
  ...rest
}: ItemProps) {
  const inGroup = useContext(InsideItemGroup);
  const Comp = as as ElementType;
  const clickable = as !== 'div' || rest.onClick !== undefined;
  const element = (
    <Comp
      data-slot="item"
      data-size={size}
      role={as === 'div' && inGroup ? 'listitem' : undefined}
      type={as === 'button' ? 'button' : undefined}
      disabled={as === 'button' ? disabled : undefined}
      aria-disabled={disabled && as !== 'button' ? true : undefined}
      aria-current={selected && as === 'a' ? true : undefined}
      {...rest}
      className={clsx(
        'group/item flex w-full flex-wrap items-center rounded-md border text-left text-body-m transition-colors outline-none',
        'focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-line-accent',
        sizes[size],
        selected
          ? clsx('bg-surface-accent', variant === 'outline' ? 'border-line-accent' : 'border-transparent')
          : variants[variant],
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
      {children}
    </Comp>
  );
  return as === 'label' ? <InsideItemLabel.Provider value>{element}</InsideItemLabel.Provider> : element;
}

export type ItemMediaVariant = 'default' | 'icon' | 'image';

export interface ItemMediaProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `default`: the content as is (an `Icon` in `on-surface-muted`, a `Checkbox`, an avatar).
   * `icon`: a height2 tile with a `line` stroke on `surface-muted` around a 16px `Icon`.
   * `image`: a 40px image, cropped to fill, `rounded-sm`.
   */
  variant?: ItemMediaVariant;
}

const media: Record<ItemMediaVariant, string> = {
  default: 'text-on-surface-muted',
  icon: 'size-height2 rounded-sm border border-line bg-surface-muted text-on-surface',
  image: 'size-10 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover',
};

/** Leading media: icon, icon tile, image or a selection control. Moves to the top when the item has a description. */
export function ItemMedia({ variant = 'default', className, ...rest }: ItemMediaProps) {
  return (
    <div
      data-slot="item-media"
      {...rest}
      className={clsx(
        'flex shrink-0 items-center justify-center gap-l group-has-[[data-slot=item-description]]/item:self-start',
        variant === 'default' && 'group-has-[[data-slot=item-description]]/item:mt-xs',
        media[variant],
        className,
      )}
    />
  );
}

/** Title and description column. Takes the free width; a second `ItemContent` (e.g. a value) fits its content. */
export function ItemContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="item-content"
      {...rest}
      className={clsx('flex min-w-0 flex-1 flex-col gap-xs [&+[data-slot=item-content]]:flex-none', className)}
    />
  );
}

/** Item title: Body M, medium weight, sentence case. */
export function ItemTitle({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="item-title"
      {...rest}
      className={clsx('flex min-w-0 items-center gap-l text-body-m font-medium', className)}
    />
  );
}

/** Secondary line under the title: Body S, `on-surface-muted`, at most 2 lines. */
export function ItemDescription({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="item-description"
      {...rest}
      className={clsx(
        'line-clamp-2 text-body-s text-on-surface-muted group-aria-disabled/item:text-on-surface-disabled group-disabled/item:text-on-surface-disabled',
        className,
      )}
    />
  );
}

/** Trailing controls: icon buttons, buttons, badges, a switch, a chevron. */
export function ItemActions({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="item-actions" {...rest} className={clsx('flex shrink-0 items-center gap-l', className)} />;
}

/** Full-width row above media and content, e.g. an image or a title with a badge. */
export function ItemHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="item-header"
      {...rest}
      className={clsx('flex basis-full items-center justify-between gap-l', className)}
    />
  );
}

/** Full-width row under media and content, e.g. meta information or buttons. */
export function ItemFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="item-footer"
      {...rest}
      className={clsx('flex basis-full items-center justify-between gap-l', className)}
    />
  );
}

export interface ItemGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Space between items: none (default, for lists with separators or popup rows) or `s`. */
  gap?: 'none' | 's';
}

/** A list of items (`role="list"`). */
export function ItemGroup({ gap = 'none', className, ...rest }: ItemGroupProps) {
  return (
    <InsideItemGroup.Provider value>
      <div
        role="list"
        data-slot="item-group"
        {...rest}
        className={clsx('flex flex-col', gap === 's' && 'gap-s', className)}
      />
    </InsideItemGroup.Provider>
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
