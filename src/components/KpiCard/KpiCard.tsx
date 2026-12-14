import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { Icon, type IconName } from '../Icon';
import { Tooltip } from '../Tooltip';
import { Widget, type WidgetVariant } from '../Widget';

export interface KpiDelta {
  /** Signed change, already formatted: "+4.2%", "−0.8 pp", "+€12K". */
  value: string;
  /** Direction of the change: picks the arrow. */
  direction: 'up' | 'down' | 'flat';
  /** Whether this change is good news (green) or bad news (red). Flat changes are always neutral. */
  good?: boolean;
}

export interface KpiTarget {
  /** Target label, already formatted: "Target 95%". */
  label: string;
  /** Share of the target reached, 0 to 1 (values above 1 fill the bar). */
  progress: number;
}

/** Layout. Draft options: `stacked` (label, value, then details) or `inline` (icon tile left, one row). */
export type KpiCardLayout = 'stacked' | 'inline';

export interface KpiCardProps extends HTMLAttributes<HTMLElement> {
  /** Metric name, sentence case: "Net operating income". */
  label: string;
  /** Current value, already formatted: "€4.82M", "94.2%". */
  value: string;
  /** Optional unit after the value, smaller: "/ sq m / month", "years". */
  unit?: string;
  /** Change against the comparison period, as a status `Badge` with an arrow. */
  delta?: KpiDelta;
  /** What the delta compares with, sentence case: "vs Nov 2025". */
  comparison?: string;
  /** Optional trend values (oldest first), drawn as a sparkline. */
  trend?: number[];
  /** Optional progress towards a target, drawn as a meter. */
  target?: KpiTarget;
  /** Icon of the metric, by name from the Icons tab. Shown in a tile in the `inline` layout. */
  icon?: IconName;
  /** Optional explanation of the metric, in a `Tooltip` on an `info` icon after the label. */
  info?: ReactNode;
  /** Default `stacked`. */
  layout?: KpiCardLayout;
  /** Frame look, as in `Widget`. Default `outline`. */
  variant?: WidgetVariant;
}

const arrows: Record<KpiDelta['direction'], IconName> = {
  up: 'arrow-top-long',
  down: 'arrow-down-long',
  flat: 'arrow-right-long',
};

function DeltaBadge({ delta }: { delta: KpiDelta }) {
  const variant = delta.direction === 'flat' ? 'secondary' : delta.good ? 'success-muted' : 'danger-muted';
  return <Badge size="xs" variant={variant} leadingIcon={arrows[delta.direction]} label={delta.value} />;
}

/** Line sparkline: stretches to its box; color `chart-1`, a `chart-1` wash below the line. */
export function Sparkline({ values, className }: { values: number[]; className?: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  // SVG user units: 100 across, 30 high with a 1-unit margin so the stroke is not clipped.
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${29 - ((v - min) / span) * 28}`);
  return (
    <svg
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      aria-hidden
      className={clsx('block h-height2 w-full overflow-visible text-chart-1', className)}
    >
      <polygon points={`0,30 ${points.join(' ')} 100,30`} className="fill-current opacity-10" />
      <polyline
        points={points.join(' ')}
        vectorEffect="non-scaling-stroke"
        className="fill-none stroke-current stroke-2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Meter: `accent` fill on an `accent-muted` track. */
function Meter({ target }: { target: KpiTarget }) {
  const pct = Math.max(0, Math.min(1, target.progress)) * 100;
  return (
    <div className="flex flex-col gap-s">
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pct)}
        aria-label={target.label}
        className="h-1.5 overflow-hidden rounded-full bg-accent-muted"
      >
        {/* Width is data (share of target), not a visual constant. */}
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-body-s text-on-surface-muted">{target.label}</span>
    </div>
  );
}

function Label({ label, info }: { label: string; info?: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-s">
      <span className="truncate text-body-m text-on-surface-muted">{label}</span>
      {info && (
        <Tooltip content={info} portal>
          <span tabIndex={0} aria-label={`About ${label}`} className="inline-flex shrink-0 text-on-surface-muted">
            <Icon name="info" />
          </span>
        </Tooltip>
      )}
    </div>
  );
}

function Value({ value, unit }: { value: string; unit?: string }) {
  return (
    <div className="flex min-w-0 items-baseline gap-s">
      <span className="truncate text-h2 text-on-surface">{value}</span>
      {unit && <span className="shrink-0 text-body-m text-on-surface-muted">{unit}</span>}
    </div>
  );
}

/** One headline metric in a widget frame: label, big value, and optional delta, sparkline or target meter. */
export function KpiCard({
  label,
  value,
  unit,
  delta,
  comparison,
  trend,
  target,
  icon,
  info,
  layout = 'stacked',
  variant = 'outline',
  className,
  ...rest
}: KpiCardProps) {
  const change = (delta || comparison) && (
    <div className="flex min-w-0 items-center gap-l">
      {delta && <DeltaBadge delta={delta} />}
      {comparison && <span className="truncate text-body-s text-on-surface-muted">{comparison}</span>}
    </div>
  );

  if (layout === 'inline') {
    return (
      <Widget {...rest} variant={variant} className={clsx('flex-row items-center gap-xl p-xxl', className)}>
        {icon && (
          <span className="flex size-height3 shrink-0 items-center justify-center rounded-lg bg-accent-muted text-on-accent-muted">
            <Icon name={icon} size={24} />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <Label label={label} info={info} />
          <Value value={value} unit={unit} />
        </div>
        {change && <div className="flex shrink-0 flex-col items-end gap-s">{change}</div>}
      </Widget>
    );
  }

  return (
    <Widget {...rest} variant={variant} className={clsx('gap-l p-xxl', className)}>
      <Label label={label} info={info} />
      <Value value={value} unit={unit} />
      {change}
      {trend && <Sparkline values={trend} className="mt-s" />}
      {target && (
        <div className="mt-s">
          <Meter target={target} />
        </div>
      )}
    </Widget>
  );
}
