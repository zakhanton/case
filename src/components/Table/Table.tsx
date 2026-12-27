import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  type HTMLAttributes,
  type ReactNode,
  type ButtonHTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from 'react';
import clsx from 'clsx';
import { IconButton, type IconButtonProps } from '../Button';
import type { IconSize } from '../Icon';
import { Image, type ImageProps } from '../Image';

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

interface TablePinnedValue {
  /** Width of the pinned column set by dragging its edge, in px; `undefined`: sized by its content. */
  width?: number;
  /** `width` without the header cell's side padding: the width of its content wrapper. */
  contentWidth?: number;
  setWidth: (width: number | undefined, contentWidth?: number) => void;
  /** Half the container's width: the most a content-sized pinned column takes. */
  limit?: number;
  resizing: boolean;
  setResizing: (resizing: boolean) => void;
  container: RefObject<HTMLDivElement | null>;
}

const TablePinnedContext = createContext<TablePinnedValue>({
  setWidth: () => {},
  resizing: false,
  setResizing: () => {},
  container: { current: null },
});

/**
 * Width of the content wrapper of a pinned cell (runtime values, so inline styles). Sized by dragging: the header
 * cell's wrapper takes the dragged width, which sets the column, and the body cells' wrappers fill the column
 * without pushing it wider (`w-0 min-w-full`), clipping what does not fit. Sized by its content: never more than
 * half the table's visible width, so on a narrow screen the scrolling columns stay in view.
 */
function usePinnedContent(pinned: boolean | undefined, head: boolean): { className?: string; style?: CSSProperties } {
  const { contentWidth, limit } = useContext(TablePinnedContext);
  if (!pinned) return {};
  if (contentWidth !== undefined) {
    return head ? { className: 'overflow-hidden', style: { width: contentWidth } } : { className: 'w-0 min-w-full overflow-hidden' };
  }
  return { style: limit ? { maxWidth: limit } : undefined };
}

/** Where a column is pinned: `true` the first column at the left edge, `'end'` the last column at the right edge. */
export type TablePinned = boolean | 'end';

/**
 * Pinned columns stay at their edge while the table scrolls sideways, above the scrolling cells (under the sticky
 * header): the first column at the left, the last ones at the right (each after the first offset by the widths of
 * the pinned cells after it, see `usePinnedEndOffsets`). The last columns stick only while the table is at least
 * `md` (768px) wide; narrower, they scroll with the others, so pinned columns never squeeze them out.
 *
 * They keep their own width (`pinnedWidth`): when the table is wider than its columns, the spare width goes to the
 * scrolling columns between them, never to a pinned one.
 */
const pinnedBase = 'sticky left-0 z-1';
const pinnedEndBase = 'relative cq-md:sticky cq-md:right-0 cq-md:z-1';

/**
 * Width of a pinned cell: its content width, or the width the user dragged (first column). `w-px` makes the column
 * fixed-width in the table's automatic layout: it still widens to its content, but a table wider than its columns
 * shares the spare width among the other (auto) columns only. So a pinned column never grows on a wide screen, and
 * a dragged width stays exactly the dragged width.
 */
const pinnedWidth = 'w-px';

/**
 * A pinned column's 1px `line` stroke. It lies just outside the cell, over the nearest pixel of the scrolling
 * columns (right of the first column, left of the last), so a stroke in the scrolling columns that meets it (at the
 * edge, or while it scrolls under) is covered instead of doubling it.
 */
function PinnedStroke({ end = false }: { end?: boolean }) {
  return (
    <span
      aria-hidden
      className={clsx(
        'pointer-events-none absolute inset-y-0 w-px bg-line',
        end ? 'right-full' : 'left-full group-data-resizing/table:bg-line-accent',
      )}
    />
  );
}

/**
 * Drag handle on the pinned column's edge, in its header cell: a short `line-strong` grip on the stroke (accent while
 * hovered, focused or dragged) in a 16px-wide hit area, for mouse, touch and pen. Arrow keys resize by 16px,
 * Home and End go to the minimum and maximum, a double click (or Escape) goes back to the content width.
 * Min `min-w-30` (120px); max `width30` (480px), and never more than three quarters of the table's visible width.
 */
function PinnedResizeHandle() {
  const { width, setWidth, setResizing, container } = useContext(TablePinnedContext);
  const drag = useRef<{ x: number; width: number } | null>(null);
  const [shown, setShown] = useState<number>();
  const cell = (el: Element) => el.closest('th') as HTMLTableCellElement;
  const bounds = (th: HTMLTableCellElement) => {
    const style = getComputedStyle(th);
    const min = parseFloat(style.minWidth) || 0;
    const visible = container.current?.clientWidth ?? Infinity;
    const max = Math.max(min, Math.min(parseFloat(style.maxWidth) || Infinity, visible * 0.75));
    return { min, max };
  };
  const resize = (th: HTMLTableCellElement, next: number) => {
    const { min, max } = bounds(th);
    const clamped = Math.round(Math.min(max, Math.max(min, next)));
    const style = getComputedStyle(th);
    const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
    setWidth(clamped, clamped - padding);
    setShown(clamped);
  };
  const onPointerDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, width: cell(e.currentTarget).getBoundingClientRect().width };
    setResizing(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (!drag.current) return;
    resize(cell(e.currentTarget), drag.current.width + e.clientX - drag.current.x);
  };
  const onPointerEnd = () => {
    drag.current = null;
    setResizing(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    const th = cell(e.currentTarget);
    const current = th.getBoundingClientRect().width;
    // One step is 1rem, the `xxl` size.
    const step = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const { min, max } = bounds(th);
    const next =
      e.key === 'ArrowLeft' ? current - step
      : e.key === 'ArrowRight' ? current + step
      : e.key === 'Home' ? min
      : e.key === 'End' ? max
      : undefined;
    if (e.key === 'Escape') {
      setWidth(undefined);
      setShown(undefined);
    } else if (next !== undefined) {
      e.preventDefault();
      resize(th, next);
    }
  };
  return (
    <span
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize Column"
      aria-valuenow={shown ?? width}
      tabIndex={0}
      title="Drag to resize, double-click to fit content"
      data-slot="table-resize-handle"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        setWidth(undefined);
        setShown(undefined);
      }}
      onKeyDown={onKeyDown}
      className="group/resize absolute inset-y-0 left-full z-2 flex w-xxl -translate-x-1/2 cursor-col-resize touch-none items-center justify-center outline-none"
    >
      <span className="h-height1 w-xs rounded-full bg-line-strong transition-colors group-hover/resize:bg-line-accent group-focus-visible/resize:bg-line-accent group-data-resizing/table:bg-line-accent" />
    </span>
  );
}

/** Outer cells of an unframed table: `xxl` side padding, in line with the content of the widget around it. */
const unframedEdges = 'first:pl-xxl last:pr-xxl';

/**
 * Header rows under a pinned header cell that spans them (`rowSpan`): their first (or last) cell is not at the
 * table's edge, so it keeps the inner `xl` padding.
 */
const unframedHeadEdges = [
  unframedEdges,
  '[thead:has(tr:first-child>th[data-pinned][rowspan]:first-child)_tr:not(:first-child)>&:first-child]:pl-xl',
  '[thead:has(tr:first-child>th[data-pinned-end][rowspan]:last-child)_tr:not(:first-child)>&:last-child]:pr-xl',
];

/**
 * Right offsets of the pinned last columns (runtime widths, so inline styles): in each row, a pinned-end cell sticks
 * at the summed width of the pinned-end cells after it. Only while they stick (`cq-md`); below, no offset.
 * Updated when the table, its rows or those cells change size.
 */
function usePinnedEndOffsets(container: RefObject<HTMLDivElement | null>) {
  useLayoutEffect(() => {
    const table = container.current?.querySelector('table');
    if (!table) return;
    const cells = new ResizeObserver(() => place());
    const place = () => {
      for (const tr of table.querySelectorAll('tr')) {
        const pinned = [...tr.children].filter((c): c is HTMLElement => c.hasAttribute('data-pinned-end'));
        let right = 0;
        for (let i = pinned.length - 1; i >= 0; i--) {
          const cell = pinned[i];
          cells.observe(cell);
          const sticky = getComputedStyle(cell).position === 'sticky';
          cell.style.right = sticky && right ? `${right}px` : '';
          right += cell.getBoundingClientRect().width;
        }
      }
    };
    place();
    const resize = new ResizeObserver(place);
    resize.observe(table);
    const rows = new MutationObserver(place);
    rows.observe(table, { childList: true, subtree: true });
    return () => {
      cells.disconnect();
      resize.disconnect();
      rows.disconnect();
    };
  }, [container]);
}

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
  /**
   * Starting width of a pinned first column in px, e.g. one the user set before. Leave out to size it by its
   * content (at most half the table's visible width). The user can always drag its edge to resize it.
   */
  defaultPinnedWidth?: number;
  /** Called with the new width while the user resizes the pinned column, `undefined` when reset to its content. */
  onPinnedWidthChange?: (width: number | undefined) => void;
  /**
   * Shown under the header rows while the body has no rows (no search results): an `Empty`, centered in the visible
   * width even when the columns scroll sideways. The header stays, so a search or filter in it can be changed.
   */
  empty?: ReactNode;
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
  defaultPinnedWidth,
  onPinnedWidthChange,
  empty,
  className,
  children,
  ...rest
}: TableProps) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setOwnWidth] = useState(defaultPinnedWidth);
  const [contentWidth, setContentWidth] = useState<number>();
  const [resizing, setResizing] = useState(false);
  const [limit, setLimit] = useState<number>();
  usePinnedEndOffsets(container);
  const setWidth = (next: number | undefined, content?: number) => {
    setOwnWidth(next);
    setContentWidth(next === undefined ? undefined : content);
    onPinnedWidthChange?.(next);
  };
  useLayoutEffect(() => {
    const el = container.current;
    if (!el) return;
    // A starting width: convert it to the content width once the header cell's padding is known.
    if (width !== undefined && contentWidth === undefined) {
      const th = el.querySelector<HTMLElement>('th[data-pinned]');
      if (th) {
        const style = getComputedStyle(th);
        setContentWidth(width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
      }
    }
    const update = () => setLimit(Math.round(el.clientWidth / 2));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <TableSizeContext.Provider value={size}>
      <TableFramedContext.Provider value={framed}>
        <TablePinnedContext.Provider value={{ width, contentWidth, setWidth, limit, resizing, setResizing, container }}>
        <div
          data-slot="table"
          data-resizing={resizing || undefined}
          {...rest}
          className={clsx(
            // `@container`: a pinned last column sticks only while the table is wide enough (`cq-md`).
            '@container group/table flex min-h-0 w-full flex-1 flex-col gap-l',
            resizing && 'cursor-col-resize select-none',
            className,
          )}
        >
          <div
            ref={container}
            data-slot="table-container"
            className={clsx(
              'min-h-0 w-full flex-1 overflow-auto bg-surface',
              framed && 'rounded-xl border border-line',
              containerClassName,
            )}
          >
            <table className="w-full border-separate border-spacing-0 text-body-m text-on-surface">{children}</table>
            {/* The container's width, not the table's, and stuck to its left edge: stays in view while scrolled. */}
            {empty && (
              <div data-slot="table-empty" className="sticky left-0 w-full">
                {empty}
              </div>
            )}
          </div>
          {pagination}
        </div>
        </TablePinnedContext.Provider>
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
  /**
   * Excluded row: it doesn't count (left out of totals). Its text is `on-surface-disabled` with a line through; it
   * stays selectable, so it can be included again.
   */
  excluded?: boolean;
}

/** Row state for pinned cells, which need an opaque background of their own. */
const TableRowContext = createContext({ selected: false, clickable: false });

/** One row (`tr`). Body rows are separated by a 1px `line` stroke. */
export function TableRow({ selected = false, interactive, excluded = false, className, ...rest }: TableRowProps) {
  const clickable = interactive ?? rest.onClick !== undefined;
  return (
    <TableRowContext.Provider value={{ selected, clickable }}>
      <tr
        data-slot="table-row"
        data-excluded={excluded || undefined}
        aria-selected={selected || undefined}
        {...rest}
        className={clsx(
          'group/row transition-colors',
          selected && 'bg-surface-accent',
          excluded && 'text-on-surface-disabled line-through',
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
  /**
   * `true`, first column only: pinned to the left edge while the table scrolls sideways; its header cell gets a drag
   * handle on the column's edge to resize it (see `resizable`). `'end'`, last columns: pinned to the right edge
   * (totals or summary columns), sized by their content. Pinned columns keep their width on a wide screen: the spare
   * width goes to the scrolling columns. Set it on every cell of the column.
   */
  pinned?: TablePinned;
  /** Pinned first column: show the resize handle. Default `true`. */
  resizable?: boolean;
  /**
   * A control that fills the cell in place of the title: a size `m` search `Input` in the pinned first column's
   * header (spanning both header rows). It keeps its own text style, not CAPS.
   */
  control?: ReactNode;
}

const sortIcons = { asc: 'sort-up', desc: 'sort-down', none: 'sort' } as const;

/** Column header cell (`th`): CAPS title, then up to 3 xs icon buttons. `surface-muted` background, `line` stroke under it. */
export function TableHead({
  align = 'left',
  sort,
  onSort,
  actions,
  pinned,
  resizable = true,
  control,
  className,
  style,
  children,
  ...rest
}: TableHeadProps) {
  const size = useTableSize();
  const framed = useContext(TableFramedContext);
  const end = pinned === 'end';
  const start = !!pinned && !end;
  const content = usePinnedContent(start, true);
  const sortButton = onSort && (
    <TableAction
      icon={sortIcons[sort || 'none']}
      label={sort === 'asc' ? 'Sorted Ascending' : sort === 'desc' ? 'Sorted Descending' : 'Sort'}
      className={clsx(sort && 'text-on-surface')}
      onClick={onSort}
    />
  );
  return (
    <th
      data-slot="table-head"
      scope="col"
      aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : undefined}
      data-pinned={start || undefined}
      data-pinned-end={end || undefined}
      {...rest}
      style={style}
      className={clsx(
        'bg-surface-muted px-xl align-middle text-caps whitespace-nowrap text-on-surface-muted',
        // min-w-30 and max-w-width30: the resize limits (120px, 480px), read by the handle.
        start ? [pinnedBase, pinnedWidth, 'min-w-30 max-w-width30'] : end ? [pinnedEndBase, pinnedWidth] : 'relative',
        stroke,
        headHeights[size],
        !framed && unframedHeadEdges,
        aligns[align].text,
        className,
      )}
    >
      <div className={clsx('flex items-center gap-s', aligns[align].flex, content.className)} style={content.style}>
        {control ? (
          <div className="min-w-0 flex-1 normal-case">{control}</div>
        ) : (
          <span className="min-w-0 truncate">{children}</span>
        )}
        {(sortButton || actions) && (
          <span className="flex shrink-0 items-center gap-xs">
            {sortButton}
            {actions}
          </span>
        )}
      </div>
      {pinned && <PinnedStroke end={end} />}
      {start && resizable && <PinnedResizeHandle />}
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
  /**
   * Pinned while the table scrolls sideways: `true` the first column at the left edge, `'end'` the last columns at
   * the right edge. Set it on every cell of the column.
   */
  pinned?: TablePinned;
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
  const end = pinned === 'end';
  const content = usePinnedContent(!!pinned && !end, false);
  const tree = level !== undefined;
  return (
    <td
      data-slot="table-cell"
      data-pinned-end={end || undefined}
      {...rest}
      className={clsx(
        'group/cell px-xl align-middle group-last/row:after:hidden',
        pinned
          ? [
              end ? pinnedEndBase : pinnedBase,
              pinnedWidth,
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
      <div className={clsx('flex items-center gap-l', aligns[align].flex, content.className)} style={content.style}>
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
      {pinned && <PinnedStroke end={end} />}
    </td>
  );
}

export type TableRowTriggerProps = ButtonHTMLAttributes<HTMLButtonElement>;

/**
 * The name of the record in the first cell of a clickable row, as a button that looks like text: it brings the row's
 * action to the keyboard. The click goes on to the `TableRow`, so set `onClick` there. On keyboard focus the whole
 * cell gets the focus outline.
 */
export function TableRowTrigger({ className, ...rest }: TableRowTriggerProps) {
  return (
    <button
      type="button"
      data-slot="table-row-trigger"
      {...rest}
      className={clsx(
        // The outline is drawn on the cell (`relative` or sticky), so clipped text never cuts it off.
        'block max-w-full cursor-pointer overflow-hidden text-left text-ellipsis outline-none',
        'focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:z-1',
        'focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-line-accent',
        className,
      )}
    />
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
        {/* Wrap by default; in a `whitespace-nowrap` cell that is too narrow, end in an ellipsis. */}
        <div className="overflow-hidden text-body-m text-ellipsis break-words text-on-surface">{title}</div>
        {subtitle && <div className="overflow-hidden text-body-s text-ellipsis break-words text-on-surface-muted">{subtitle}</div>}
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

const imageIconSizes: Record<TableSize, IconSize> = { s: 12, m: 16, l: 16, xl: 24 };

/**
 * A photo in a cell (an asset, a unit): an `Image` sized by the row height,
 * `s` 20px, `m` 24px, `l` 32px square, `xl` 64 × 48px. Without a photo it shows the `Image` placeholder.
 */
export function TableImage({ className, ...rest }: Omit<ImageProps, 'iconSize'>) {
  const size = useTableSize();
  return (
    <Image
      iconSize={imageIconSizes[size]}
      {...rest}
      className={clsx(imageSizes[size], className)}
    />
  );
}

