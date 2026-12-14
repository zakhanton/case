import { createContext, useContext, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { Icon } from '../Icon';
import { Tooltip } from '../Tooltip';

/**
 * Frame look. Draft options for Anton to choose from (only one will stay):
 * - `outline`: `surface` with a 1px `line` border, on a `surface` page.
 * - `elevated`: `surface` with `shadow-sm`, no border, on a `surface-muted` page.
 * - `filled`: `surface-muted` fill, no border or shadow, on a `surface` page.
 */
export type WidgetVariant = 'outline' | 'elevated' | 'filled';
export const widgetVariants: WidgetVariant[] = ['outline', 'elevated', 'filled'];

const variantClasses: Record<WidgetVariant, string> = {
  outline: 'bg-surface border border-line',
  elevated: 'bg-surface shadow-sm',
  filled: 'bg-surface-muted',
};

/** Page background each frame look is designed for (dashboard canvas). */
export const widgetCanvas: Record<WidgetVariant, string> = {
  outline: 'bg-surface',
  elevated: 'bg-surface-muted',
  filled: 'bg-surface',
};

const WidgetContext = createContext<{ variant: WidgetVariant }>({ variant: 'outline' });
export const useWidget = () => useContext(WidgetContext);

export interface WidgetProps extends HTMLAttributes<HTMLElement> {
  /** Frame look. Default `outline`. */
  variant?: WidgetVariant;
  /** `WidgetHeader`, then `WidgetBody` (or a `KpiCard`'s own content). */
  children: ReactNode;
}

/** Dashboard widget frame: a rounded card that holds a header and one KPI, chart or table. */
export function Widget({ variant = 'outline', className, children, ...rest }: WidgetProps) {
  return (
    <WidgetContext.Provider value={{ variant }}>
      <section
        {...rest}
        className={clsx('group/widget flex min-w-0 flex-col overflow-hidden rounded-xl', variantClasses[variant], className)}
      >
        {children}
      </section>
    </WidgetContext.Provider>
  );
}

export interface WidgetHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Widget title: `text-h5`, Title Case. */
  title: string;
  /** Optional line under the title: scope and period, sentence case ("All properties, Jan to Dec 2026"). */
  subtitle?: string;
  /** Optional explanation of the metric, shown in a `Tooltip` on an `info` icon after the title. */
  info?: ReactNode;
  /** Ghost `IconButton`s, size `s`, at the right side ("Filter", "Download", "Full Screen", "More"). */
  actions?: ReactNode;
  /** Show `actions` only while the widget is hovered or has focus inside. */
  actionsOnHover?: boolean;
  /** Optional second row of controls under the title: a period `ButtonGroup`, filter badges. */
  toolbar?: ReactNode;
  /** Adds a 1px `line` bottom stroke. */
  divider?: boolean;
}

/** Widget header (toolbar): title, optional subtitle and info, actions on the right, optional controls row. */
export function WidgetHeader({
  title,
  subtitle,
  info,
  actions,
  actionsOnHover,
  toolbar,
  divider,
  className,
  ...rest
}: WidgetHeaderProps) {
  return (
    <div {...rest} className={clsx('flex shrink-0 flex-col', divider && 'mb-xxl border-b border-line', className)}>
      <div className={clsx('flex items-center gap-xl px-xxl', subtitle ? 'h-height4' : 'h-height3')}>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex min-w-0 items-center gap-s">
            <h3 className="truncate text-h5 text-on-surface">{title}</h3>
            {info && (
              <Tooltip content={info} portal>
                <span tabIndex={0} aria-label={`About ${title}`} className="inline-flex shrink-0 text-on-surface-muted">
                  <Icon name="info" />
                </span>
              </Tooltip>
            )}
          </div>
          {subtitle && <p className="truncate text-body-s text-on-surface-muted">{subtitle}</p>}
        </div>
        {actions && (
          <div
            className={clsx(
              'flex shrink-0 items-center gap-s',
              actionsOnHover &&
                'opacity-0 transition-opacity group-focus-within/widget:opacity-100 group-hover/widget:opacity-100',
            )}
          >
            {actions}
          </div>
        )}
      </div>
      {toolbar && <div className="flex flex-wrap items-center gap-l px-xxl pb-xl">{toolbar}</div>}
    </div>
  );
}

export interface WidgetBodyProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/** Widget content area: `px-xxl pb-xxl`. A header with a divider keeps `xxl` below its stroke. */
export function WidgetBody({ className, children, ...rest }: WidgetBodyProps) {
  return (
    <div {...rest} className={clsx('min-h-0 flex-1 px-xxl pb-xxl', className)}>
      {children}
    </div>
  );
}
