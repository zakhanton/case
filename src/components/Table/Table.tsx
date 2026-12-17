import {
  createContext,
  useContext,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';
import clsx from 'clsx';
import { IconButton, type IconButtonProps } from '../Button';

/**
 * Row height, picked by the tallest content in the rows (cells grow past it when text wraps):
 * `s` height1-5 (24px): dense text only. `m` height2 (32px, default): text, badges, icon buttons, xs avatars.
 * `l` height3 (48px): title + subtitle, 32px image or avatar. `xl` height4 (64px): title + subtitle with a large image.
 */
export type TableSize = 's' | 'm' | 'l' | 'xl';
export const tableSizes: TableSize[] = ['s', 'm', 'l', 'xl'];
export type TableAlign = 'left' | 'right' | 'center';

const TableSizeContext = createContext<TableSize>('m');
/** `false` inside a frame that already has one (a `Widget`): no own border, outer columns line up with the frame's content. */
const TableFramedContext = createContext(true);

/**
 * Pinned first column: stays at the left edge while the table scrolls sideways, above the scrolling cells
 * (under the sticky header).
 */
const pinnedBase = 'sticky left-0 z-1';

/**
 * The pinned column's 1px `line` stroke. It lies just outside the cell, over the first pixel of the scrolling
 * columns, so a stroke in the scrolling columns that meets it (at the left edge, or while it scrolls under)
 * is covered instead of doubling it.
 */
function PinnedStroke() {
  return <span aria-hidden className="pointer-events-none absolute inset-y-0 left-full w-px bg-line" />;
}

/** Outer cells of an unframed table: `xxl` side padding, in line with the content of the widget around it. */
const unframedEdges = 'first:pl-xxl last:pr-xxl';

/** Row height of the table around it. */
export function useTableSize() {
  return useContext(TableSizeContext);
}

const rowHeights: Record<TableSize, string> = {
  s: 'h-height1-5 py-xs',
  m: 'h-height2 py-s',
  l: 'h-height3 py-l',
  xl: 'h-height4 py-l',
};

/** Header cells are never taller than height2: `s` tables get a height1-5 header. */
const headHeights: Record<TableSize, string> = {
  s: 'h-height1-5',
  m: 'h-height2',
  l: 'h-height2',
  xl: 'h-height2',
};

/** 1px `line` stroke under a cell, drawn inside its height so rows keep their exact height token. */
const stroke = 'after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-line';

const aligns: Record<TableAlign, { text: string; flex: string }> = {
  left: { text: 'text-left', flex: 'justify-start' },
  right: { text: 'text-right', flex: 'justify-end' },
  center: { text: 'text-center', flex: 'justify-center' },
};

export interface TableProps extends HTMLAttributes<HTMLDivElement> {
  /** Row height: `s` 24px, `m` 32px (default), `l` 48px, `xl` 64px. Pick it by the tallest cell content. */
  size?: TableSize;
  /** `Pagination` (with `PaginationPerPage`), shown under the table container, outside it. */
  pagination?: ReactNode;
  /**
   * Classes for the table container (the bordered box that scrolls). It has no min or max size of its own:
   * set one here only where it is specified (`max-h-height40`).
   */
  containerClassName?: string;
  /**
   * Own container frame (`line` stroke, `rounded-xl`). Default `true`. Set `false` for a table inside a `Widget`
   * (in a `flush` `WidgetBody`): the widget is the frame, and the outer columns get `xxl` padding to line up with it.
   */
  framed?: boolean;
  /** `TableHeader` and `TableBody`. */
  children?: ReactNode;
}

/**
 * A data table. The container looks like the other containers (`surface`, `line` stroke, `rounded-xl`) without
 * scroll shades or min/max sizes: it fills the width and height of its parent and scrolls inside, with the
 * header row stuck to the top. Pagination goes under it.
 */
export function Table({
  size = 'm',
  pagination,
  containerClassName,
  framed = true,
  className,
  children,
  ...rest
}: TableProps) {
  return (
    <TableSizeContext.Provider value={size}>
      <TableFramedContext.Provider value={framed}>
        <div data-slot="table" {...rest} className={clsx('flex min-h-0 w-full flex-1 flex-col gap-l', className)}>
          <div
            data-slot="table-container"
            className={clsx(
              'min-h-0 w-full flex-1 overflow-auto bg-surface',
              framed && 'rounded-xl border border-line',
              containerClassName,
            )}
          >
            <table className="w-full border-separate border-spacing-0 text-body-m text-on-surface">{children}</table>
          </div>
          {pagination}
        </div>
      </TableFramedContext.Provider>
    </TableSizeContext.Provider>
  );
}

/** Header rows (`thead`). Stays at the top of the container while the body scrolls. */
export function TableHeader({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead data-slot="table-header" {...rest} className={clsx('sticky top-0 z-10', className)} />;
}

/** Body rows (`tbody`). */
export function TableBody(props: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody data-slot="table-body" {...props} />;
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** Selected row: `surface-accent` background, no hover. */
  selected?: boolean;
  /** Hover and pressed backgrounds (`ghost-hover`, `ghost-pressed`). On by default when `onClick` is set. */
  interactive?: boolean;
}

/** Row state for pinned cells, which need an opaque background of their own. */
const TableRowContext = createContext({ selected: false, clickable: false });

/** One row (`tr`). Body rows are separated by a 1px `line` stroke. */
export function TableRow({ selected = false, interactive, className, ...rest }: TableRowProps) {
  const clickable = interactive ?? rest.onClick !== undefined;
  return (
    <TableRowContext.Provider value={{ selected, clickable }}>
      <tr
        data-slot="table-row"
        aria-selected={selected || undefined}
        {...rest}
        className={clsx(
          'group/row transition-colors',
          selected && 'bg-surface-accent',
          clickable && !selected && 'cursor-pointer hover:bg-ghost-hover active:bg-ghost-pressed',
          className,
        )}
      />
    </TableRowContext.Provider>
  );
}

export interface TableHeadProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Column title: CAPS text style, `on-surface-muted`. Written in sentence case; the style capitalizes it. */
  children?: ReactNode;
  /** Text alignment; right for numbers. Default `left`. */
  align?: TableAlign;
  /** Current sort of this column. Sets `aria-sort` and the sort button icon. */
  sort?: 'asc' | 'desc' | false;
  /** Makes the column sortable: shows a sort button first among the actions. */
  onSort?: () => void;
  /** Up to 3 `TableAction`s after the title (sort comes first and counts as one): filter, column menu. Always visible. */
  actions?: ReactNode;
  /** First column only: pinned to the left edge while the table scrolls sideways. Set it on every cell of the column. */
  pinned?: boolean;
}

const sortIcons = { asc: 'sort-up', desc: 'sort-down', none: 'sort' } as const;

/** Column header cell (`th`): CAPS title, then up to 3 xs icon buttons. `surface-muted` background, `line` stroke under it. */
export function TableHead({
  align = 'left',
  sort,
  onSort,
  actions,
  pinned,
  className,
  children,
  ...rest
}: TableHeadProps) {
  const size = useTableSize();
  const framed = useContext(TableFramedContext);
  const sortButton = onSort && (
    <TableAction
      icon={sortIcons[sort || 'none']}
      label={sort === 'asc' ? 'Sorted ascending' : sort === 'desc' ? 'Sorted descending' : 'Sort'}
      className={clsx(sort && 'text-on-surface')}
      onClick={onSort}
    />
  );
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : undefined}
      {...rest}
      className={clsx(
        'bg-surface-muted px-xl align-middle text-caps whitespace-nowrap text-on-surface-muted',
        pinned ? pinnedBase : 'relative',
        stroke,
        headHeights[size],
        !framed && unframedEdges,
        aligns[align].text,
        className,
      )}
    >
      <div className={clsx('flex items-center gap-s', aligns[align].flex)}>
        <span className="min-w-0 truncate">{children}</span>
        {(sortButton || actions) && (
          <span className="flex shrink-0 items-center gap-xs">
            {sortButton}
            {actions}
          </span>
        )}
      </div>
      {pinned && <PinnedStroke />}
    </th>
  );
}

export interface TableCellProps extends Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Text alignment; right for numbers. Default `left`. */
  align?: TableAlign;
  /** `TableAction`s at the end of the cell. They show while the cell is hovered or focused, unless `actionsVisible`. */
  actions?: ReactNode;
  /** Show the actions all the time instead of on hover. Only where specified. */
  actionsVisible?: boolean;
  /**
   * Tree rows, first column only: nesting depth from 0. Each level indents the content by one toggle (20px + gap).
   * A row at a level without `expanded` is a leaf: a blank space keeps its text in line with its siblings.
   */
  level?: number;
  /**
   * Tree rows: the row has children; `true` while they show. Shows the expand/collapse toggle, and the cell text
   * becomes Body M medium so rows with nested rows stand out from their children.
   */
  expanded?: boolean;
  /** Called by the toggle with the new `expanded` value. */
  onExpandedChange?: (expanded: boolean) => void;
  /** First column only: pinned to the left edge while the table scrolls sideways. Set it on every cell of the column. */
  pinned?: boolean;
}

/**
 * Data cell (`td`): Body M regular, `on-surface`. Text wraps and the row grows; numbers align right.
 * Interactive content is a size `s` `ghost` `Badge`; every other badge in a table is size `xs`.
 */
export function TableCell({
  align = 'left',
  actions,
  actionsVisible = false,
  level,
  expanded,
  onExpandedChange,
  pinned,
  className,
  children,
  ...rest
}: TableCellProps) {
  const size = useTableSize();
  const row = useContext(TableRowContext);
  const framed = useContext(TableFramedContext);
  const tree = level !== undefined;
  return (
    <td
      data-slot="table-cell"
      {...rest}
      className={clsx(
        'group/cell px-xl align-middle group-last/row:after:hidden',
        pinned
          ? [
              pinnedBase,
              row.selected ? 'bg-surface-accent' : 'bg-surface',
              // The row's hover and pressed backgrounds are see-through: lay them over the opaque cell.
              row.clickable &&
                !row.selected &&
                'before:pointer-events-none before:absolute before:inset-0 group-hover/row:before:bg-ghost-hover group-active/row:before:bg-ghost-pressed',
            ]
          : 'relative',
        stroke,
        rowHeights[size],
        !framed && unframedEdges,
        aligns[align].text,
        className,
      )}
    >
      <div className={clsx('flex items-center gap-l', aligns[align].flex)}>
        {tree &&
          Array.from({ length: level }, (_, i) => <span key={i} aria-hidden className="w-height1-25 shrink-0" />)}
        {tree &&
          (expanded === undefined ? (
            <span aria-hidden className="w-height1-25 shrink-0" />
          ) : (
            <TableAction
              icon={expanded ? 'expand-down' : 'expand-right'}
              label={expanded ? 'Collapse' : 'Expand'}
              aria-expanded={expanded}
              onClick={(e) => {
                e.stopPropagation();
                onExpandedChange?.(!expanded);
              }}
            />
          ))}
        <div className={clsx('min-w-0', align === 'left' && 'flex-1', tree && expanded !== undefined && 'font-medium')}>
          {children}
        </div>
        {actions && (
          <div
            className={clsx(
              'flex shrink-0 items-center gap-xs',
              !actionsVisible &&
                'opacity-0 transition-opacity group-focus-within/cell:opacity-100 group-hover/cell:opacity-100',
            )}
          >
            {actions}
          </div>
        )}
      </div>
      {pinned && <PinnedStroke />}
    </td>
  );
}

export type TableActionProps = Omit<IconButtonProps, 'size' | 'variant'>;

/** An xs `ghost` `IconButton` for header and cell actions (sort, filter, copy, open, more). */
export function TableAction({ className, ...rest }: TableActionProps) {
  return <IconButton size="xs" variant="ghost" {...rest} className={clsx('text-on-surface-muted', className)} />;
}

export interface TableCellContentProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Leading media: `TableImage`, `Avatar` or an `Icon`. */
  media?: ReactNode;
  /** First line: Body M regular, `on-surface`. */
  title: ReactNode;
  /** Second line: Body S, `on-surface-muted`. */
  subtitle?: ReactNode;
}

/** Complex cell content: media + title + subtitle, `gap-l`, text wraps. Use `l` or `xl` rows with a subtitle. */
export function TableCellContent({ media, title, subtitle, className, ...rest }: TableCellContentProps) {
  return (
    <div data-slot="table-cell-content" {...rest} className={clsx('flex items-center gap-l text-left', className)}>
      {media && <div className="flex shrink-0 items-center">{media}</div>}
      <div className="flex min-w-0 flex-col">
        <div className="text-body-m break-words text-on-surface">{title}</div>
        {subtitle && <div className="text-body-s break-words text-on-surface-muted">{subtitle}</div>}
      </div>
    </div>
  );
}

const imageSizes: Record<TableSize, string> = {
  s: 'size-height1-25',
  m: 'size-height1-5',
  l: 'size-height2',
  xl: 'h-height3 w-height4',
};

/**
 * A photo in a cell (an asset, a unit), cropped to fill, `rounded-sm`. Its size follows the row height:
 * `s` 20px, `m` 24px, `l` 32px square, `xl` 64 × 48px.
 */
export function TableImage({ className, alt = '', ...rest }: ImgHTMLAttributes<HTMLImageElement>) {
  const size = useTableSize();
  return (
    <img
      data-slot="table-image"
      alt={alt}
      {...rest}
      className={clsx('shrink-0 rounded-sm bg-surface-muted object-cover', imageSizes[size], className)}
    />
  );
}
