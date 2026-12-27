import { Children, isValidElement, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import clsx from 'clsx';
import { DashboardDateProvider } from '../../components/PeriodPicker';
import { Skeleton, SkeletonText } from '../../components/Skeleton';
import { Widget } from '../../components/Widget';
import { AppShell, type AppShellProps } from '../AppShell';

/** Share of the row an item takes on the widest layout (3 columns). */
export type DashboardItemWidth = 'third' | 'half' | 'two-thirds' | 'full';

/** Columns of the dashboard grid for a content area width: 1 below `md`, 2 from `md`, 3 from `lg`. */
export type DashboardColumns = 1 | 2 | 3;

export interface DashboardItemProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Share of the row on the 3-column layout. Default: items without a width share what the others leave, evenly
   * (1 item full, 2 halves, 3 thirds; next to a `two-thirds` item, a third).
   * On 2 columns items pair up (one column each) and `full` or an unpaired item takes the whole line; on 1 column
   * every item takes the whole line.
   */
  width?: DashboardItemWidth;
  /** One `KpiCard` or `Widget`. It stretches to the height of the tallest item in its line. */
  children: ReactNode;
}

/** Grid tracks per width on the 3-column layout (6 tracks, so thirds and halves both fit). */
const tracks: Record<DashboardItemWidth, number> = { third: 2, half: 3, 'two-thirds': 4, full: 6 };

const lgSpan: Record<DashboardItemWidth, string> = {
  third: 'cq-lg:col-span-2',
  half: 'cq-lg:col-span-3',
  'two-thirds': 'cq-lg:col-span-4',
  full: 'cq-lg:col-span-6',
};

/**
 * One item of a `DashboardRow`. Usually set implicitly: the row wraps every child that is not a `DashboardItem`.
 * Use it to give an item its `width`.
 */
export function DashboardItem({ width: _width, className, children, ...rest }: DashboardItemProps) {
  // `width` is read by DashboardRow and never reaches the DOM.
  return (
    <div {...rest} data-slot="dashboard-item" className={clsx('flex min-w-0 flex-col *:flex-1', className)}>
      {children}
    </div>
  );
}

/**
 * Columns each item takes on the 2-column layout: items pair up, one column each, in order; a `full` item and an
 * item left without a partner (the third of three) take the whole line, so a row never leaves a hole.
 */
export function dashboardMediumSpans(widths: DashboardItemWidth[]): (1 | 2)[] {
  const spans: (1 | 2)[] = [];
  for (let i = 0; i < widths.length; i++) {
    const pairs = (w?: DashboardItemWidth) => w !== undefined && w !== 'full';
    if (pairs(widths[i]) && pairs(widths[i + 1])) {
      spans.push(1, 1);
      i++;
    } else {
      spans.push(2);
    }
  }
  return spans;
}

export interface DashboardRowProps extends HTMLAttributes<HTMLDivElement> {
  /** Up to 3 `KpiCard`s or `Widget`s, or `DashboardItem`s to set their `width`. */
  children: ReactNode;
}

/**
 * One row of the dashboard: up to 3 items that share a line and stretch to the same height. When the content area
 * is too narrow for the row, its items wrap inside the row (never into the next row), so items from different rows
 * never stretch to each other's height.
 */
export function DashboardRow({ className, children, ...rest }: DashboardRowProps) {
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<Partial<DashboardItemProps>>[];
  const set = items.map((child) => (child.type === DashboardItem ? child.props.width : undefined));
  // Items without a width share what the others leave of the row's 6 tracks.
  const free = 6 - set.reduce((sum, w) => sum + (w ? tracks[w] : 0), 0);
  const open = set.filter((w) => !w).length;
  const share = open ? Math.floor(free / open) : 0;
  const fallback: DashboardItemWidth = share >= 6 ? 'full' : share >= 4 ? 'two-thirds' : share >= 3 ? 'half' : 'third';
  const widths = set.map((w) => w ?? fallback);
  if (import.meta.env?.DEV) {
    const total = widths.reduce((sum, w) => sum + tracks[w], 0);
    if (items.length > 3 || total > 6) {
      console.warn(`DashboardRow: at most 3 items and one full row of width (got ${items.length} items: ${widths.join(', ')}).`);
    }
  }
  const md = dashboardMediumSpans(widths);
  return (
    <div
      {...rest}
      data-slot="dashboard-row"
      className={clsx('grid grid-cols-1 gap-xxl cq-md:grid-cols-2 cq-lg:grid-cols-6', className)}
    >
      {items.map((child, i) => {
        const span = clsx(md[i] === 1 ? 'cq-md:col-span-1' : 'cq-md:col-span-2', lgSpan[widths[i]]);
        return child.type === DashboardItem ? (
          <DashboardItem key={child.key ?? i} {...(child.props as DashboardItemProps)} className={clsx(span, child.props.className)} />
        ) : (
          <DashboardItem key={child.key ?? i} className={span}>
            {child}
          </DashboardItem>
        );
      })}
    </div>
  );
}

export interface DashboardGridProps extends HTMLAttributes<HTMLDivElement> {
  /** `DashboardRow`s, top to bottom. */
  children: ReactNode;
}

/**
 * The grid of a dashboard: `DashboardRow`s stacked with `gap-xxl`. It is the size container its rows measure, so
 * the column count follows the width the grid gets (the content area), not the screen.
 */
export function DashboardGrid({ className, children, ...rest }: DashboardGridProps) {
  return (
    <div {...rest} data-slot="dashboard-grid" className={clsx('@container flex flex-col gap-xxl', className)}>
      {children}
    </div>
  );
}

/** A KPI card's loading shape inside a real `Widget` frame: label, value, comparison. */
function KpiSkeleton() {
  return (
    <Widget className="gap-l p-xxl">
      <SkeletonText className="w-1/2" />
      <SkeletonText textStyle="h2" className="w-2/3" />
      <SkeletonText textStyle="body-s" className="w-1/3" />
    </Widget>
  );
}

/** A chart widget's loading shape inside a real `Widget` frame: title, then the plot. */
function ChartSkeleton() {
  return (
    <Widget>
      <div className="flex h-height3 items-center px-xxl">
        <SkeletonText textStyle="h5" className="w-1/3" />
      </div>
      <div className="px-xxl pb-xxl">
        <Skeleton className="h-64 w-full" />
      </div>
    </Widget>
  );
}

/** A table widget's loading shape inside a real `Widget` frame: title, then rows of `height2` like its records. */
function TableSkeleton({ rows }: { rows: number }) {
  return (
    <Widget>
      <div className="flex h-height3 items-center px-xxl">
        <SkeletonText textStyle="h5" className="w-1/4" />
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex h-height2 items-center gap-xxl border-t border-line px-xxl">
          {['w-1/4', 'w-1/3', 'w-1/4', 'w-1/3'].map((width, c) => (
            <div key={c} className="min-w-0 flex-1">
              <SkeletonText className={width} />
            </div>
          ))}
        </div>
      ))}
    </Widget>
  );
}

export interface DashboardPageSkeletonProps {
  /** Rows of a full-width table widget between the KPI cards and the charts, for a dashboard that has one there. */
  tableRows?: number;
}

/**
 * Default loading content of a dashboard: a row of three KPI cards and a row with a two-thirds and a one-third
 * chart widget, as `Skeleton`s in real `Widget` frames, laid out by the same grid as the real dashboard.
 */
export function DashboardPageSkeleton({ tableRows = 0 }: DashboardPageSkeletonProps) {
  return (
    <DashboardGrid>
      <DashboardRow>
        <KpiSkeleton />
        <KpiSkeleton />
        <KpiSkeleton />
      </DashboardRow>
      {tableRows > 0 && (
        <DashboardRow>
          <TableSkeleton rows={tableRows} />
        </DashboardRow>
      )}
      <DashboardRow>
        <DashboardItem width="two-thirds">
          <ChartSkeleton />
        </DashboardItem>
        <ChartSkeleton />
      </DashboardRow>
    </DashboardGrid>
  );
}

export interface DashboardPageProps extends Omit<AppShellProps, 'children' | 'skeleton'> {
  /**
   * The `PageHeader`: title, then in `badges` the favorite toggle (`FavoriteButton`) and the
   * filters: objects and legal entities (`FilterBadge`), then the dashboard date (`PeriodPicker variant="badge"
   * selection="single"`).
   */
  header?: ReactNode;
  /**
   * An `Alert` above the rows, full width, about what people came to review: a triggered alert opened from the Inbox
   * or the Alert Station.
   */
  alert?: ReactNode;
  /** `DashboardRow`s of `KpiCard`s and `Widget`s, top to bottom. */
  children?: ReactNode;
  /** Placeholder while `loading`. Default `DashboardPageSkeleton`. */
  skeleton?: ReactNode;
  /**
   * The dashboard date, picked in the header: widgets show data as of this day. Every widget's date picker
   * (`useWidgetDate`) follows it; people can still pick another date per widget until the dashboard date changes
   * again. Charts over a period also have their own period picker, which the date doesn't change.
   */
  date?: Date;
}

/**
 * Page template for dashboards: an `AppShell` whose content area holds a `DashboardGrid` of rows. Items in a row
 * share a line and stretch to the same height; a row holds at most 3. The grid has 3 columns when the content area
 * is at least `lg` (1024px) wide, 2 from `md` (768px), 1 below, measured on the content area so collapsing the
 * menu can add a column. The header filters what every widget shows; its date is the date the widgets show data
 * for (`date`).
 */
export function DashboardPage({ skeleton, date, alert, children, ...shell }: DashboardPageProps) {
  return (
    <AppShell {...shell} skeleton={skeleton ?? <DashboardPageSkeleton />}>
      <DashboardDateProvider date={date}>
        {alert && (
          // `tabIndex`: people came for the alert, so it gets the focus when the page opens from another one.
          <div data-slot="dashboard-page-alert" tabIndex={-1} className="pb-xxl outline-none">
            {alert}
          </div>
        )}
        <DashboardGrid>{children}</DashboardGrid>
      </DashboardDateProvider>
    </AppShell>
  );
}
