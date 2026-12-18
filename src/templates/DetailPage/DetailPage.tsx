import { createContext, useContext, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import type { FloatingFooterProps } from '../../components/Footer';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import { SkeletonText } from '../../components/Skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/Table';
import { Tabs, TabsContent, TabsList } from '../../components/Tabs';
import { Widget, WidgetBody } from '../../components/Widget';
import { AppShell, type AppShellProps } from '../AppShell';
import { DashboardGrid } from '../DashboardPage';

/** How a board lays out its content: one widget that fills it, or rows of widgets that scroll. */
export type DetailBoardLayout = 'widget' | 'dashboard';
export const detailBoardLayouts: DetailBoardLayout[] = ['widget', 'dashboard'];

/** Whether the page has a board bar: boards are then tab panels. */
const DetailPageContext = createContext({ boards: false });

export interface DetailBoardProps extends HTMLAttributes<HTMLDivElement> {
  /** The `value` of the board's tab (a `TabsTrigger` in `boards`). Shown only while that tab is selected. */
  value?: string;
  /**
   * `widget` (default): one `Widget` that fills the board, usually a table widget whose `Table` scrolls inside it.
   * `dashboard`: `DashboardRow`s of `KpiCard`s and `Widget`s on the dashboard grid; the board scrolls under the
   * board bar.
   */
  layout?: DetailBoardLayout;
  /** One `Widget` (`widget` layout) or `DashboardRow`s (`dashboard` layout). */
  children: ReactNode;
}

/**
 * One board of a detail page: the content of one tab, like one sheet of a client's spreadsheet. Usually one big
 * table widget that fills the board; boards with several widgets use the `dashboard` layout.
 */
export function DetailBoard({ value, layout = 'widget', className, children, ...rest }: DetailBoardProps) {
  const { boards } = useContext(DetailPageContext);
  const { ref, shades, update } = useScrollShades();
  const classes = clsx(
    'flex min-h-0 flex-1 flex-col',
    // The one widget stretches to the board's height; its table scrolls inside it.
    layout === 'widget' && '*:min-h-0 *:flex-1',
    layout === 'dashboard' && 'relative',
    className,
  );
  const content =
    layout === 'dashboard' ? (
      <>
        <div ref={ref} onScroll={update} className="min-h-0 flex-1 overflow-auto">
          <DashboardGrid>{children}</DashboardGrid>
        </div>
        <ScrollShade edge="top" show={shades.start} className="from-surface" />
        <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
      </>
    ) : (
      children
    );
  if (boards && value !== undefined) {
    return (
      <TabsContent {...rest} value={value} data-slot="detail-board" className={classes}>
        {content}
      </TabsContent>
    );
  }
  return (
    <div {...rest} data-slot="detail-board" className={classes}>
      {content}
    </div>
  );
}

export interface DetailPageSkeletonProps {
  /** Number of columns. Default 6. */
  columns?: number;
  /** Number of rows. Default 14. */
  rows?: number;
}

/**
 * Default loading content of a board: a table widget, as `Skeleton`s in a real `Widget` frame with an unframed
 * `Table` (empty header row), filling the board like the real widget.
 */
export function DetailPageSkeleton({ columns = 6, rows = 14 }: DetailPageSkeletonProps) {
  const cols = Array.from({ length: columns }, (_, i) => i);
  return (
    <Widget className="min-h-0 flex-1">
      <div className="flex h-height3 shrink-0 items-center px-xxl">
        <SkeletonText textStyle="h5" className="w-1/4" />
      </div>
      <WidgetBody flush>
        <Table framed={false}>
          <TableHeader>
            <TableRow>
              {cols.map((c) => (
                <TableHead key={c} align={c === 0 ? 'left' : 'right'}>
                  <span className="sr-only">Loading</span>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: rows }, (_, r) => (
              <TableRow key={r}>
                {cols.map((c) => (
                  <TableCell key={c} align={c === 0 ? 'left' : 'right'}>
                    {c === 0 ? (
                      <div className="w-width15">
                        <SkeletonText className={r % 4 === 0 ? 'w-1/2' : 'w-2/3'} />
                      </div>
                    ) : (
                      <SkeletonText className={(r + c) % 3 === 0 ? 'ml-auto w-12' : 'ml-auto w-20'} />
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </WidgetBody>
    </Widget>
  );
}

export interface DetailPageProps extends Omit<AppShellProps, 'children' | 'skeleton'> {
  /**
   * The boards: a `TabsTrigger` per board, Title Case labels ("Versions Comparison"). They form the board bar
   * (`line` tabs) under the page header. Leave out for a page with one board.
   */
  boards?: ReactNode;
  /** Controlled: `value` of the selected board. */
  value?: string;
  /** Uncontrolled: `value` of the board selected at first. */
  defaultValue?: string;
  /** Called with the `value` of the board the user selects. */
  onBoardChange?: (value: string) => void;
  /** Ghost size `s` `IconButton`s right after the last board tab: Board Settings (`setting-line`). */
  boardActions?: ReactNode;
  /** Information about the record at the right end of the board bar: an xs `Avatar` and Body S text. */
  boardInfo?: ReactNode;
  /** `DetailBoard`s, one per board tab (or one, without `boards`). */
  children?: ReactNode;
  /** The board is loading: the board bar stays, the board area shows `skeleton` and gets `aria-busy`. */
  loading?: boolean;
  /** Placeholder while `loading`. Default `DetailPageSkeleton` (a table widget). */
  skeleton?: ReactNode;
  /**
   * A `FloatingFooter` for the selected rows of the board's table. While it shows (`count` above 0) the page keeps
   * `height5` free under the board, so the footer never covers the last rows.
   */
  footer?: ReactElement<FloatingFooterProps>;
}

/**
 * Page template for one record (a budget, an asset, a dashboard in review): an `AppShell` whose page header has a
 * back button, a board bar of `line` tabs under it, and the selected board below, which is usually one big table
 * widget filling the page. Like the sheets of a client's spreadsheet, each board is a tab. A side `panel`
 * (threads) opens at the right of the page.
 *
 * Narrow (content area under `sm`, 640px), the board information moves under the tabs; the tabs scroll sideways
 * when they don't fit, with the board actions always next to them.
 */
export function DetailPage({
  boards,
  value,
  defaultValue,
  onBoardChange,
  boardActions,
  boardInfo,
  loading = false,
  skeleton,
  footer,
  children,
  ...shell
}: DetailPageProps) {
  const footerShown = !!footer && footer.props.count > 0;
  const content = loading ? (
    <div aria-busy className="flex min-h-0 flex-1 flex-col">
      {skeleton ?? <DetailPageSkeleton />}
    </div>
  ) : (
    children
  );
  return (
    <AppShell {...shell}>
      <DetailPageContext.Provider value={{ boards: !!boards }}>
        {boards ? (
          <Tabs
            variant="line"
            value={value}
            defaultValue={defaultValue}
            onValueChange={onBoardChange}
            data-slot="detail-page"
            className={clsx('@container relative h-full', footerShown && 'pb-height5')}
          >
            {/* Narrow: tabs (with the board actions) on the first line, the board information under them. */}
            <div data-slot="detail-page-bar" className="flex shrink-0 flex-col gap-l cq-sm:flex-row cq-sm:gap-0">
              <div className="relative flex min-w-0 flex-1 items-center gap-s">
                {/* 1px `line` under the whole bar; the tabs' own base line and selected underline lie on it. */}
                <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 border-b border-line" />
                <div className="flex min-w-0">
                  <TabsList aria-label="Boards">{boards}</TabsList>
                </div>
                {boardActions && <div className="flex shrink-0 items-center gap-s">{boardActions}</div>}
              </div>
              {boardInfo && (
                <div className="flex shrink-0 items-center gap-l text-body-s text-on-surface-muted cq-sm:border-b cq-sm:border-line cq-sm:pl-xxl">
                  {boardInfo}
                </div>
              )}
            </div>
            {content}
            {footer}
          </Tabs>
        ) : (
          <div data-slot="detail-page" className={clsx('relative flex h-full flex-col', footerShown && 'pb-height5')}>
            {content}
            {footer}
          </div>
        )}
      </DetailPageContext.Provider>
    </AppShell>
  );
}
