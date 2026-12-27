import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Icon, type IconName } from '../Icon';
import { Skeleton, SkeletonText } from '../Skeleton';
import { Tooltip } from '../Tooltip';
import { Widget } from '../Widget';

export interface KpiDelta {
  /** Signed change, already formatted: "+4.2%", "−0.8 pp", "+$12K". */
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

export interface KpiAlert {
  /** The level and the threshold the value crosses, sentence case: "Critical below 90%". */
  label: string;
  /** `warning` or `critical`: the alert's level. */
  level: 'warning' | 'critical';
}

export interface KpiCardProps extends HTMLAttributes<HTMLElement> {
  /** Metric name, sentence case: "Net operating income". */
  label: string;
  /**
   * Short description of the formula or variable behind the metric, sentence case. Required: every KPI has one.
   * Shown in a `Tooltip` on the `info` icon after the label.
   */
  info: ReactNode;
  /**
   * Opens the full description of the formula or variable (info drawer, specified later). Called by the `info` icon
   * and by the tooltip's "More Info" button.
   */
  onMoreInfo?: () => void;
  /** Current value, already formatted: "$4.82M", "94.2%". */
  value: string;
  /** Optional unit after the value, smaller: "/ month", "years". */
  unit?: string;
  /** Change against the comparison period, as a status `Badge` with an arrow. */
  delta?: KpiDelta;
  /** What the delta compares with, sentence case: "vs Nov 2025". */
  comparison?: string;
  /** Setting "With trend": trend values (oldest first), drawn as a sparkline. */
  trend?: number[];
  /** Setting "With target": progress towards a target, drawn as a meter. */
  target?: KpiTarget;
  /**
   * The value crosses a threshold of an alert (Alert Station): a status badge with the `bell` icon after the value,
   * and the card's stroke in the level's color.
   */
  alert?: KpiAlert;
  /**
   * The card's own date: a `dropdown` `PeriodPicker` with `selection="single"` and `align="end"`, at the right of the
   * label row. No period: a KPI's comparison period is a widget setting.
   */
  date?: ReactNode;
  /** New values are loading: skeletons in place of the value, change, trend and target. Label, info and date stay. */
  loading?: boolean;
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
function Meter({ target, loading }: { target: KpiTarget; loading: boolean }) {
  const pct = Math.max(0, Math.min(1, target.progress)) * 100;
  return (
    <div className="flex flex-col gap-s">
      {loading ? (
        <Skeleton className="h-1.5 w-full rounded-full" />
      ) : (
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
      )}
      <span className="text-body-s text-on-surface-muted">{target.label}</span>
    </div>
  );
}

/** Metric label with its info icon: hover or focus shows the short description, click opens the full one. */
function Label({ label, info, onMoreInfo }: { label: string; info: ReactNode; onMoreInfo?: () => void }) {
  return (
    <div className="flex min-w-0 items-center gap-s">
      <span className="truncate text-body-m text-on-surface-muted">{label}</span>
      <Tooltip
        portal
        content={info}
        actions={
          <Button size="s" variant="primary" trailingIcon="expand-right" onClick={onMoreInfo}>
            More Info
          </Button>
        }
      >
        <button
          type="button"
          aria-label={`About ${label}`}
          onClick={onMoreInfo}
          className="inline-flex shrink-0 cursor-pointer rounded-xs text-on-surface-muted transition-colors hover:text-on-surface focus-visible:outline-2 focus-visible:outline-line-accent"
        >
          <Icon name="info" />
        </button>
      </Tooltip>
    </div>
  );
}

function Value({ value, unit, alert }: { value: string; unit?: string; alert?: KpiAlert }) {
  const number = (
    <div className="flex min-w-0 items-baseline gap-s">
      <span className="truncate text-h2 text-on-surface">{value}</span>
      {unit && <span className="shrink-0 text-body-m text-on-surface-muted">{unit}</span>}
    </div>
  );
  if (!alert) return number;
  return (
    // The badge goes under the value where the card is too narrow for both.
    <div className="flex min-w-0 flex-wrap items-center gap-x-l gap-y-s">
      {number}
      <Badge
        size="xs"
        variant={alert.level === 'critical' ? 'danger-muted' : 'warning-muted'}
        leadingIcon="bell"
        label={alert.label}
      />
    </div>
  );
}

const alertStroke: Record<KpiAlert['level'], string> = {
  warning: 'border-line-warning',
  critical: 'border-line-danger',
};

/**
 * One headline metric in a widget frame: label with info, big value, change, and the optional settings
 * "With trend" (sparkline) and "With target" (meter), which can be on together.
 */
export function KpiCard({
  label,
  info,
  onMoreInfo,
  value,
  unit,
  delta,
  comparison,
  trend,
  target,
  alert,
  date,
  loading = false,
  className,
  ...rest
}: KpiCardProps) {
  const labelRow = <Label label={label} info={info} onMoreInfo={onMoreInfo} />;
  return (
    <Widget {...rest} aria-busy={loading || undefined} className={clsx('gap-l p-xxl', alert && !loading && alertStroke[alert.level], className)}>
      {date ? (
        <div className="flex min-w-0 items-center justify-between gap-l">
          {labelRow}
          <div className="flex shrink-0 items-center">{date}</div>
        </div>
      ) : (
        labelRow
      )}
      {loading ? <SkeletonText textStyle="h2" className="w-1/2" /> : <Value value={value} unit={unit} alert={alert} />}
      {(delta || comparison) && (
        <div className="flex min-w-0 items-center gap-l">
          {delta &&
            (loading ? (
              <Skeleton>
                <DeltaBadge delta={delta} />
              </Skeleton>
            ) : (
              <DeltaBadge delta={delta} />
            ))}
          {comparison && <span className="truncate text-body-s text-on-surface-muted">{comparison}</span>}
        </div>
      )}
      {trend && (loading ? <Skeleton className="mt-s h-height2 w-full" /> : <Sparkline values={trend} className="mt-s" />)}
      {target && (
        <div className="mt-s">
          <Meter target={target} loading={loading} />
        </div>
      )}
    </Widget>
  );
}
