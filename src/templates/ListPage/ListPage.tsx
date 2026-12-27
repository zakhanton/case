import type { ReactElement, ReactNode } from 'react';
import type { FloatingFooterProps } from '../../components/Footer';
import clsx from 'clsx';
import { Skeleton, SkeletonText } from '../../components/Skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, type TableSize } from '../../components/Table';
import { AppShell, type AppShellProps } from '../AppShell';

export interface ListPageProps extends Omit<AppShellProps, 'children' | 'skeleton'> {
  /**
   * An `Alert` about the whole list, above the toolbar: imported files that need the user, a failed sync. Full width;
   * it stays while the records load.
   */
  alert?: ReactNode;
  /**
   * Search over the list: an `Input` with the `search` leading icon, first in the toolbar. The toolbar sizes it:
   * `w-width15`, or the whole toolbar width when the content area is under `sm` (640px), with the filters and
   * actions on the next line.
   */
  search?: ReactNode;
  /** Filter controls right after the search: a "Filter" outline `Button`, `SelectInput`s, `Badge`s of active filters. */
  filters?: ReactNode;
  /** Buttons for the whole list at the right end of the toolbar (import, connect, add). Size `m`, up to 3. */
  actions?: ReactNode;
  /** The list: one `Table`. It fills the rest of the page and scrolls inside its own container. */
  children?: ReactNode;
  /**
   * Shown in place of the table when there is nothing to show: an `Empty` (no records yet, no search results), or a
   * `danger` `Alert` when the records could not be loaded. The toolbar stays.
   */
  empty?: ReactNode;
  /** Records are loading: the toolbar stays, the table area shows `skeleton` and gets `aria-busy`. */
  loading?: boolean;
  /** Placeholder while `loading`. Default `ListPageSkeleton` (a table of `Skeleton` rows). */
  skeleton?: ReactNode;
  /**
   * A `FloatingFooter` for the selected rows. While it shows (`count` above 0) the page keeps `height5` free under
   * the table, so the footer never covers the last row or the pagination.
   */
  footer?: ReactElement<FloatingFooterProps>;
}

export interface ListPageSkeletonProps {
  /** Number of columns. Default 6. */
  columns?: number;
  /** Number of rows. Default 12. */
  rows?: number;
  /** Row height of the table it stands for. Default `m`. */
  size?: TableSize;
  /** The first column of the table is pinned: the placeholder gives it the same width rules. */
  pinned?: boolean;
  /** The first column has media (image, avatar): a block before the text. */
  media?: boolean;
}

/**
 * Default loading content of a list page: a real `Table` frame (empty header row) with `Skeleton` text in the rows,
 * so the page does not move when the records arrive. Match `columns`, `size`, `media` and `pinned` to the real table.
 */
export function ListPageSkeleton({ columns = 6, rows = 12, size = 'm', media = false, pinned = false }: ListPageSkeletonProps) {
  const cols = Array.from({ length: columns }, (_, i) => i);
  const twoLines = size === 'l' || size === 'xl';
  return (
    <Table size={size}>
      <TableHeader>
        <TableRow>
          {cols.map((c) => (
            <TableHead key={c} pinned={pinned && c === 0} resizable={false}>
              <span className="sr-only">Loading</span>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: rows }, (_, r) => (
          <TableRow key={r}>
            {cols.map((c) =>
              c === 0 ? (
                <TableCell key={c} pinned={pinned}>
                  <div className="flex items-center gap-l">
                    {media && <Skeleton className={size === 'xl' ? 'h-height3 w-height4' : 'size-height2'} />}
                    <div className="flex w-width15 flex-col">
                      <SkeletonText className="w-2/3" />
                      {twoLines && <SkeletonText textStyle="body-s" className="w-full" />}
                    </div>
                  </div>
                </TableCell>
              ) : (
                <TableCell key={c}>
                  <SkeletonText className={(r + c) % 3 === 0 ? 'w-12' : 'w-20'} />
                </TableCell>
              ),
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/**
 * Page template for lists of records (units, budgets, members): an `AppShell` whose content area holds an
 * optional `Alert`, a toolbar (search, filters, actions) and one `Table` that fills the rest of the page. The table scrolls in its
 * own container with its header stuck, so the toolbar and page header always stay in view.
 *
 * Narrow (content area under `sm`, 640px) the search takes the whole first line of the toolbar and the filters and
 * actions share the line under it; the table keeps its columns and scrolls sideways under its pinned first column.
 */
export function ListPage({
  alert,
  search,
  filters,
  actions,
  empty,
  loading = false,
  skeleton,
  footer,
  children,
  ...shell
}: ListPageProps) {
  const toolbar = search || filters || actions;
  const footerShown = !!footer && footer.props.count > 0;
  return (
    <AppShell {...shell}>
      <div data-slot="list-page" className={clsx('@container flex h-full flex-col gap-xl', footerShown && 'pb-height5')}>
        {alert && (
          <div data-slot="list-page-alert" className="shrink-0">
            {alert}
          </div>
        )}
        {toolbar && (
          // Narrow content area: search takes the first line, filters and actions share the line under it.
          <div data-slot="list-page-toolbar" className="flex shrink-0 flex-col gap-l cq-sm:flex-row cq-sm:items-center">
            {search && <div className="w-full shrink-0 cq-sm:w-width15">{search}</div>}
            {(filters || actions) && (
              <div className="flex min-w-0 flex-1 items-center gap-l">
                {filters}
                {actions && <div className="ml-auto flex min-w-0 items-center gap-l">{actions}</div>}
              </div>
            )}
          </div>
        )}
        <div aria-busy={loading || undefined} className="flex min-h-0 flex-1 flex-col">
          {loading ? (skeleton ?? <ListPageSkeleton />) : (empty ?? children)}
        </div>
        {footer}
      </div>
    </AppShell>
  );
}
