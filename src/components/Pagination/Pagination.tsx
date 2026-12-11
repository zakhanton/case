import { createContext, useContext, type ButtonHTMLAttributes, type HTMLAttributes, type LiHTMLAttributes } from 'react';
import clsx from 'clsx';
import { Button, IconButton } from '../Button';
import { base, variantClasses } from '../Button/buttonStyles';
import { Icon } from '../Icon';

/** `s` 24px or `m` 32px (default): the Button sizes. */
export type PaginationSize = 's' | 'm';
export const paginationSizes: PaginationSize[] = ['s', 'm'];

const PaginationContext = createContext<{ size: PaginationSize }>({ size: 'm' });

export interface PaginationProps extends HTMLAttributes<HTMLElement> {
  /** Size of every link, Previous/Next button and ellipsis inside. Defaults to `m`. */
  size?: PaginationSize;
}

/** Root: a `nav` landmark, centered in its container. */
export function Pagination({ size = 'm', className, children, ...rest }: PaginationProps) {
  return (
    <PaginationContext.Provider value={{ size }}>
      <nav aria-label="Pagination" className={clsx('flex w-full justify-center', className)} {...rest}>
        {children}
      </nav>
    </PaginationContext.Provider>
  );
}

/** The row of items (`ul`). */
export function PaginationContent({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={clsx('flex items-center gap-xs', className)} {...rest} />;
}

/** One item (`li`): a link, Previous/Next or an ellipsis. */
export function PaginationItem(props: LiHTMLAttributes<HTMLLIElement>) {
  return <li {...props} />;
}

export interface PaginationLinkProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The current page: `outline` with `aria-current="page"`. Other pages are `ghost`. */
  isActive?: boolean;
}

const linkSizes: Record<PaginationSize, string> = {
  s: 'h-height1-5 min-w-height1-5 px-xs text-body-s',
  m: 'h-height2 min-w-height2 px-s text-body-m',
};

/** A page number. Square at the Button height; grows with longer numbers. */
export function PaginationLink({ isActive = false, className, type = 'button', ...rest }: PaginationLinkProps) {
  const { size } = useContext(PaginationContext);
  return (
    <button
      type={type}
      aria-current={isActive ? 'page' : undefined}
      className={clsx(base, 'rounded-md tabular-nums', linkSizes[size], variantClasses[isActive ? 'outline' : 'ghost'], className)}
      {...rest}
    />
  );
}

export interface PaginationStepProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Visible label (Title Case). Defaults to "Previous" / "Next". */
  label?: string;
  /** Icon only (a ghost `IconButton`), for narrow places. `label` stays the accessible name. */
  iconOnly?: boolean;
}

/** Ghost button with `expand-left` and "Previous". Disable it on the first page. */
export function PaginationPrevious({ label = 'Previous', iconOnly = false, ...rest }: PaginationStepProps) {
  const { size } = useContext(PaginationContext);
  return iconOnly ? (
    <IconButton variant="ghost" size={size} icon="expand-left" label={label} {...rest} />
  ) : (
    <Button variant="ghost" size={size} leadingIcon="expand-left" {...rest}>
      {label}
    </Button>
  );
}

/** Ghost button with "Next" and `expand-right`. Disable it on the last page. */
export function PaginationNext({ label = 'Next', iconOnly = false, ...rest }: PaginationStepProps) {
  const { size } = useContext(PaginationContext);
  return iconOnly ? (
    <IconButton variant="ghost" size={size} icon="expand-right" label={label} {...rest} />
  ) : (
    <Button variant="ghost" size={size} trailingIcon="expand-right" {...rest}>
      {label}
    </Button>
  );
}

const ellipsisSizes: Record<PaginationSize, string> = { s: 'size-height1-5', m: 'size-height2' };

/** Stands for skipped pages. Not interactive. */
export function PaginationEllipsis({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  const { size } = useContext(PaginationContext);
  return (
    <span
      aria-hidden
      className={clsx('inline-flex items-center justify-center text-on-surface-muted', ellipsisSizes[size], className)}
      {...rest}
    >
      <Icon name="meatballs-menu" size={16} />
    </span>
  );
}

/**
 * Pages to show for `page` of `pageCount`: first, last, the current page with `siblings` on each
 * side, and `'ellipsis'` for each gap of two or more pages. The list length stays the same while
 * paging (`5 + 2 × siblings` items once there are enough pages).
 */
export function paginationRange(page: number, pageCount: number, siblings = 1): (number | 'ellipsis')[] {
  const slots = 5 + 2 * siblings;
  if (pageCount <= slots) return Array.from({ length: pageCount }, (_, i) => i + 1);
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, pageCount);
  const showLeft = left > 3;
  const showRight = right < pageCount - 2;
  if (!showLeft) return [...range(1, slots - 2), 'ellipsis', pageCount];
  if (!showRight) return [1, 'ellipsis', ...range(pageCount - (slots - 3), pageCount)];
  return [1, 'ellipsis', ...range(left, right), 'ellipsis', pageCount];
}
