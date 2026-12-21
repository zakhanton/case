import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Icon } from '../Icon';
import { Tooltip } from '../Tooltip';

export interface WidgetProps extends HTMLAttributes<HTMLElement> {
  /** `WidgetHeader`, then `WidgetBody` (or a `KpiCard`'s own content). */
  children: ReactNode;
}

/** Dashboard widget frame: a `surface` card with a 1px `line` border that holds a header and one KPI, chart or table. */
export function Widget({ className, children, ...rest }: WidgetProps) {
  return (
    <section
      {...rest}
      className={clsx('flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface', className)}
    >
      {children}
    </section>
  );
}

export interface WidgetHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Widget title: `text-h5`, Title Case. */
  title: string;
  /** Optional explanation of the metric, shown in a `Tooltip` on an `info` icon after the title. */
  info?: ReactNode;
  /** Ghost `IconButton`s, size `s`, at the right side ("Filter", "Download", "Full Screen", "More"). */
  actions?: ReactNode;
  /**
   * Labeled controls in the title row, between the title and the actions: `Switch`es and size `s` outline
   * `Button`s ("Rows" with the `filter-alt-2` trailing icon). When the header is narrower than `sm` (640px) they
   * move to a line of their own under the title row, so the title keeps its room.
   */
  controls?: ReactNode;
  /** Optional second row of the widget's own controls under the title: a period `ButtonGroup`. Makes it the "Toolbar row" header. */
  toolbar?: ReactNode;
  /**
   * The widget's date picker (`PeriodPicker` `selection="single"`). While it shows the dashboard date it is a ghost
   * icon button (`variant="icon"`, `align="end"`), first in the actions. Once people pick another date
   * (`dateChanged`) it is a `dropdown` button (`align="start"`), first in the toolbar row; the row appears for it
   * if the widget has none.
   */
  date?: ReactNode;
  /** The widget shows another date than the dashboard (`useWidgetDate`): moves `date` to the toolbar row. */
  dateChanged?: boolean;
}

/**
 * Widget header. Compact: title, optional info, labeled controls and actions in one row. Toolbar row: the same,
 * plus a second row of controls (`toolbar`). Which one a widget uses comes from its settings.
 */
export function WidgetHeader({
  title,
  info,
  actions: actionsProp,
  controls,
  toolbar: toolbarProp,
  date,
  dateChanged = false,
  className,
  ...rest
}: WidgetHeaderProps) {
  // The date moves between the actions (icon, follows the dashboard) and the toolbar row (button, its own date).
  const actions = date && !dateChanged ? (
    <>
      {date}
      {actionsProp}
    </>
  ) : (
    actionsProp
  );
  const toolbar = date && dateChanged ? (
    <>
      {date}
      {toolbarProp}
    </>
  ) : (
    toolbarProp
  );
  return (
    // No layer of its own: popups opened from it carry `z-20` and lie over the body (a table's sticky header row is
    // `z-10`) and over the widgets after it.
    <div {...rest} className={clsx('@container flex shrink-0 flex-col', className)}>
      {/* Narrow: title and actions on the first line (`order`), the controls on a line of their own under it. */}
      <div className="flex flex-wrap items-center gap-x-xl px-xxl">
        <div className="order-1 flex h-height3 min-w-0 flex-1 items-center gap-s">
          <h3 className="truncate text-h5 text-on-surface">{title}</h3>
          {info && (
            <Tooltip content={info} portal>
              <span tabIndex={0} aria-label={`About ${title}`} className="inline-flex shrink-0 text-on-surface-muted">
                <Icon name="info" />
              </span>
            </Tooltip>
          )}
        </div>
        {controls && (
          <div className="order-3 flex w-full flex-wrap items-center gap-xl pb-xl cq-sm:order-2 cq-sm:w-auto cq-sm:pb-0">
            {controls}
          </div>
        )}
        {actions && <div className="order-2 flex h-height3 shrink-0 items-center gap-s cq-sm:order-3">{actions}</div>}
      </div>
      {toolbar && <div className="flex flex-wrap items-center gap-l px-xxl pb-xl">{toolbar}</div>}
    </div>
  );
}

export interface WidgetBodyProps extends HTMLAttributes<HTMLDivElement> {
  /** No padding: content runs to the frame edges. For a `Table` with `framed={false}`. */
  flush?: boolean;
  children: ReactNode;
}

/** Widget content area: `px-xxl pb-xxl` (the header row height is the space above), or no padding when `flush`. */
export function WidgetBody({ flush, className, children, ...rest }: WidgetBodyProps) {
  return (
    <div {...rest} className={clsx('flex min-h-0 flex-1 flex-col', !flush && 'px-xxl pb-xxl', className)}>
      {children}
    </div>
  );
}
