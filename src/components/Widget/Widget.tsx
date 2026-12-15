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
  /** Optional second row of the widget's own controls under the title: a period `ButtonGroup`. Makes it the "Toolbar row" header. */
  toolbar?: ReactNode;
}

/**
 * Widget header. Compact: title, optional info and actions in one row. Toolbar row: the same, plus a second row of
 * controls (`toolbar`). Which one a widget uses comes from its settings.
 */
export function WidgetHeader({ title, info, actions, toolbar, className, ...rest }: WidgetHeaderProps) {
  return (
    <div {...rest} className={clsx('flex shrink-0 flex-col', className)}>
      <div className="flex h-height3 items-center gap-xl px-xxl">
        <div className="flex min-w-0 flex-1 items-center gap-s">
          <h3 className="truncate text-h5 text-on-surface">{title}</h3>
          {info && (
            <Tooltip content={info} portal>
              <span tabIndex={0} aria-label={`About ${title}`} className="inline-flex shrink-0 text-on-surface-muted">
                <Icon name="info" />
              </span>
            </Tooltip>
          )}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-s">{actions}</div>}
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
