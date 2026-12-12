import { createContext, useContext, type HTMLAttributes } from 'react';
import clsx from 'clsx';

/** `m` (default) for pages, tables, modals and drawers; `s` for popups, dropdowns and small cards. */
export type EmptySize = 's' | 'm';
export const emptySizes: EmptySize[] = ['s', 'm'];

/** `icon`: the icon on a rounded `surface-muted` tile. `default`: no tile, for an `Avatar` or a picture. */
export type EmptyMediaVariant = 'default' | 'icon';
export const emptyMediaVariants: EmptyMediaVariant[] = ['default', 'icon'];

const EmptySizeContext = createContext<EmptySize>('m');

const sizes: Record<
  EmptySize,
  { root: string; header: string; tile: string; title: string; description: string; content: string }
> = {
  m: {
    root: 'gap-xxl p-xxxl',
    header: 'gap-l',
    tile: 'size-height3 rounded-xl',
    title: 'text-h5',
    description: 'text-body-m',
    content: 'gap-xl',
  },
  s: {
    root: 'gap-xl p-xxl',
    header: 'gap-m',
    tile: 'size-height2 rounded-lg',
    title: 'text-body-m font-medium',
    description: 'text-body-s',
    content: 'gap-l',
  },
};

export interface EmptyProps extends HTMLAttributes<HTMLDivElement> {
  /** `m` (default) for pages, tables, modals and drawers; `s` for popups, dropdowns and small cards. */
  size?: EmptySize;
  /** Dashed `line` border with `rounded-xl` corners, for an empty area that stands on its own in a page. */
  outline?: boolean;
}

/**
 * An empty state: shown in place of content that is not there yet (no properties, no search results, no files).
 * Centered column of `EmptyHeader` (media, title, description) and `EmptyContent` (buttons).
 * Fills the width and height of its parent.
 */
export function Empty({ size = 'm', outline = false, className, ...rest }: EmptyProps) {
  return (
    <EmptySizeContext.Provider value={size}>
      <div
        data-slot="empty"
        {...rest}
        className={clsx(
          'flex min-w-0 flex-1 flex-col items-center justify-center text-center text-on-surface',
          sizes[size].root,
          outline && 'rounded-xl border border-dashed border-line',
          className,
        )}
      />
    </EmptySizeContext.Provider>
  );
}

/** Media, title and description, centered. Text wraps at `width23` (368px). */
export function EmptyHeader({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(EmptySizeContext);
  return (
    <div
      data-slot="empty-header"
      {...rest}
      className={clsx('flex max-w-width23 flex-col items-center', sizes[size].header, className)}
    />
  );
}

export interface EmptyMediaProps extends HTMLAttributes<HTMLDivElement> {
  /** `icon`: a regular `Icon` on a `surface-muted` tile. `default` (no tile): an `Avatar` or a picture. */
  variant?: EmptyMediaVariant;
}

/** Icon tile or avatar above the title. Decorative: hidden from screen readers. */
export function EmptyMedia({ variant = 'default', className, ...rest }: EmptyMediaProps) {
  const size = useContext(EmptySizeContext);
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      aria-hidden
      {...rest}
      className={clsx(
        'flex shrink-0 items-center justify-center',
        variant === 'icon' && ['bg-surface-muted text-on-surface-muted', sizes[size].tile],
        className,
      )}
    />
  );
}

/** What is empty, Title Case, one short line: "No Properties Yet". */
export function EmptyTitle({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(EmptySizeContext);
  return <div data-slot="empty-title" {...rest} className={clsx(sizes[size].title, className)} />;
}

/** Why it is empty and what to do, sentence case. Links in it are underlined `on-surface-accent`. */
export function EmptyDescription({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  const size = useContext(EmptySizeContext);
  return (
    <p
      data-slot="empty-description"
      {...rest}
      className={clsx(
        'text-on-surface-muted [&_a]:text-on-surface-accent [&_a]:underline [&_a]:underline-offset-4',
        sizes[size].description,
        className,
      )}
    />
  );
}

/** Buttons (and links) under the header, centered, wrapping at `width23`. */
export function EmptyContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const size = useContext(EmptySizeContext);
  return (
    <div
      data-slot="empty-content"
      {...rest}
      className={clsx(
        'flex w-full max-w-width23 flex-wrap items-center justify-center text-body-m',
        sizes[size].content,
        className,
      )}
    />
  );
}
