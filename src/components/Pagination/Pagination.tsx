import { useId, type ButtonHTMLAttributes, type HTMLAttributes, type LiHTMLAttributes } from 'react';
import clsx from 'clsx';
import { Button, IconButton } from '../Button';
import { base, variantClasses } from '../Button/buttonStyles';
import { Icon } from '../Icon';
import { SelectInput } from '../Input';

export type PaginationProps = HTMLAttributes<HTMLElement>;

/**
 * Root: a `nav` landmark. One size only: the small (`s`, 24px) Button size. Pages are centered; with
 * a `PaginationPerPage` first, it sits on the left and the pages on the right.
 */
export function Pagination({ className, children, ...rest }: PaginationProps) {
  return (
    <nav aria-label="Pagination" className={clsx('flex w-full items-center justify-center gap-xxl', className)} {...rest}>
      {children}
    </nav>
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

/** A page number. Square at the small Button height (24px); grows with longer numbers. */
export function PaginationLink({ isActive = false, className, type = 'button', ...rest }: PaginationLinkProps) {
  return (
    <button
      type={type}
      aria-current={isActive ? 'page' : undefined}
      className={clsx(base, 'rounded-md tabular-nums', 'h-height1-5 min-w-height1-5 px-xs text-body-s', variantClasses[isActive ? 'outline' : 'ghost'], className)}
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
  return iconOnly ? (
    <IconButton variant="ghost" size="s" icon="expand-left" label={label} {...rest} />
  ) : (
    <Button variant="ghost" size="s" leadingIcon="expand-left" {...rest}>
      {label}
    </Button>
  );
}

/** Ghost button with "Next" and `expand-right`. Disable it on the last page. */
export function PaginationNext({ label = 'Next', iconOnly = false, ...rest }: PaginationStepProps) {
  return iconOnly ? (
    <IconButton variant="ghost" size="s" icon="expand-right" label={label} {...rest} />
  ) : (
    <Button variant="ghost" size="s" trailingIcon="expand-right" {...rest}>
      {label}
    </Button>
  );
}

/** Stands for skipped pages. Not interactive. */
export function PaginationEllipsis({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      aria-hidden
      className={clsx('inline-flex items-center justify-center text-on-surface-muted', 'size-height1-5', className)}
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

export const defaultPageSizes = [10, 20, 50, 100];

export interface PaginationPerPageProps {
  /** Items per page (controlled). */
  value: number;
  /** Called with the picked number. Usually also go back to page 1. */
  onChange: (value: number) => void;
  /** Choices in the dropdown. Defaults to 10, 20, 50, 100. */
  options?: number[];
  /** Text before the dropdown, sentence case. Defaults to "Rows per page". */
  label?: string;
  disabled?: boolean;
  className?: string;
}

/** "Rows per page" and a small `SelectInput`. Put it first inside `Pagination`: it goes to the left. */
export function PaginationPerPage({
  value,
  onChange,
  options = defaultPageSizes,
  label = 'Rows per page',
  disabled,
  className,
}: PaginationPerPageProps) {
  const id = useId();
  return (
    <div className={clsx('mr-auto flex items-center gap-l', className)}>
      <label htmlFor={id} className="text-body-s whitespace-nowrap text-on-surface-muted">
        {label}
      </label>
      <div className="w-20">
        <SelectInput
          id={id}
          size="s"
          disabled={disabled}
          value={String(value)}
          onChange={(v) => onChange(Number(v))}
          options={options.map((n) => ({ value: String(n), label: String(n) }))}
        />
      </div>
    </div>
  );
}
