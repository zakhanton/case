import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { FloatingPopup } from '../../lib/floating';
import { Badge } from '../Badge';
import { Button, ButtonGroup } from '../Button';
import { Container } from '../Container';
import { Calendar, DAY_FORMAT, MONTH_FORMAT, formatDate, type DateRange, type WeekStart } from '../DatePicker';
import { Item, ItemContent, ItemGroup, ItemTitle } from '../Item';

export type PeriodPickerVariant = 'segmented' | 'dropdown' | 'badge';
export const periodPickerVariants: PeriodPickerVariant[] = ['segmented', 'dropdown', 'badge'];

/** What a custom period is made of: whole days or whole months. */
export type PeriodUnit = 'day' | 'month';

/** `range`: a period from one day (month) to another. `single`: one day (month), for "as of" snapshots. */
export type PeriodSelection = 'range' | 'single';

/** A predefined period. `range`, when given, is highlighted in the calendar while the preset is selected. */
export interface PeriodPreset {
  id: string;
  /** "Quarter" on a segment (Title Case), "Year to date" in the dropdown list (sentence case). */
  label: string;
  range?: DateRange;
}

/** The selected period: a preset's `id`, or a custom range (one day or month in `single` selection: `start` = `end`). */
export type PeriodValue = string | DateRange;

export interface PeriodPickerProps {
  /**
   * `segmented` (default): the presets as a size `s` `ButtonGroup` with a Custom segment, for a widget's toolbar row.
   * `dropdown`: one size `s` button showing the period; the presets list and the calendar open under it, for a
   * compact widget header.
   * `badge`: a size `s` `outline` `Badge` showing the period, with the same dropdown, for the `PageHeader` badges of
   * a dashboard: it sets the dashboard period that every widget follows (`DashboardPeriodProvider`).
   */
  variant?: PeriodPickerVariant;
  /** Predefined periods, in order. */
  presets: PeriodPreset[];
  value: PeriodValue;
  onChange: (value: PeriodValue) => void;
  /** Offer a custom period picked in a calendar. Default `true`. */
  custom?: boolean;
  /** Custom periods are made of `day`s or of `month`s (default; financial data is monthly). */
  unit?: PeriodUnit;
  /**
   * `range` (default): the custom period is a range, picked as its first and last day (month).
   * `single`: one day (month), for widgets that show a snapshot "as of" a date.
   */
  selection?: PeriodSelection;
  /**
   * The edge of the picker the popup lines up with: `start` (default; toolbar row, page header badge) or `end`
   * (compact header actions).
   */
  align?: 'start' | 'end';
  /** Accessible name of the picker. Default "Period". */
  label?: string;
  /** First day of the week in the calendar: `1` Monday (default), `0` Sunday. */
  weekStartsOn?: WeekStart;
  /** Earliest day of a custom period. */
  min?: Date;
  /** Latest day of a custom period, e.g. the last day with data. */
  max?: Date;
  /** Today, for highlighting. Defaults to the current date; set it for stable previews. */
  today?: Date;
  /** Start with the popup open (`dropdown` and `badge`). For previews. */
  defaultOpen?: boolean;
  className?: string;
}

export const isPeriodRange = (value: PeriodValue): value is DateRange => typeof value !== 'string';

/** A custom period as shown: `01/2026 – 06/2026` or `10/01/2026 – 12/15/2026`; one month or day alone. */
export function formatPeriod(range: DateRange, unit: PeriodUnit = 'month') {
  const pattern = unit === 'month' ? MONTH_FORMAT : DAY_FORMAT;
  const start = formatDate(range.start, pattern);
  const end = formatDate(range.end, pattern);
  return start === end ? start : `${start} – ${end}`;
}

/**
 * The period a widget shows: predefined periods (Month, Quarter, Year; Year to date…) and a custom period
 * picked as a range in a `Calendar`.
 */
export function PeriodPicker({
  variant = 'segmented',
  presets,
  value,
  onChange,
  custom = true,
  unit = 'month',
  selection = 'range',
  align = 'start',
  label = 'Period',
  weekStartsOn = 1,
  min,
  max,
  today,
  defaultOpen = false,
  className,
}: PeriodPickerProps) {
  const [open, setOpen] = useState(defaultOpen && variant !== 'segmented');
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const popup = useRef<HTMLDivElement>(null);
  const ranged = isPeriodRange(value);
  const preset = ranged ? undefined : presets.find((p) => p.id === value);
  const listed = variant !== 'segmented';

  // The list takes focus on its selected item (the calendar focuses itself in the segmented variant).
  useEffect(() => {
    if (open && listed) popup.current?.querySelector<HTMLElement>('[data-selected], button')?.focus();
  }, [open, listed]);

  // Closes on a click outside or Escape; Escape returns focus to the control that opened it.
  const floating = (node: ReactNode) => (
    <FloatingPopup
      anchor={root}
      align={align}
      popupRef={popup}
      onDismiss={(reason) => {
        setOpen(false);
        if (reason === 'escape') refocus();
      }}
    >
      {node}
    </FloatingPopup>
  );

  // Focus back to the control that opened the popup (the first button when it started open).
  function refocus() {
    (trigger.current ?? root.current?.querySelector('button'))?.focus();
  }
  const choose = (next: PeriodValue) => {
    onChange(next);
    setOpen(false);
    refocus();
  };
  const toggle = (e: { currentTarget: HTMLButtonElement }) => {
    trigger.current = e.currentTarget;
    setOpen((o) => !o);
  };

  const single = selection === 'single';
  const shown = ranged ? value : (preset?.range ?? null);
  const calendar = single ? (
    <Calendar
      autoFocus={variant === 'segmented'}
      mode={unit}
      value={shown?.start ?? null}
      onChange={(d) => choose({ start: d, end: d })}
      weekStartsOn={weekStartsOn}
      min={min}
      max={max}
      today={today}
    />
  ) : (
    <div className="flex flex-col gap-s">
      <Calendar
        autoFocus={variant === 'segmented'}
        mode={unit}
        range={shown}
        onRangeChange={choose}
        weekStartsOn={weekStartsOn}
        min={min}
        max={max}
        today={today}
      />
      <p className="px-l text-body-s text-on-surface-muted">Pick the first and last {unit}</p>
    </div>
  );
  const customText = ranged ? formatPeriod(value, unit) : 'Custom';
  const customName = single ? 'Custom date' : 'Custom period';
  if (listed) {
    const text = ranged ? customText : (preset?.label ?? '');
    const opener = {
      'aria-haspopup': 'dialog' as const,
      'aria-expanded': open,
      'aria-label': `${label}: ${text}`,
      onClick: toggle,
    };
    return (
      <div ref={root} className={clsx('relative inline-flex', className)}>
        {variant === 'badge' ? (
          <Badge variant="outline" label={text} leadingIcon="calendar" trailingIcon="expand-down" {...opener} />
        ) : (
          <Button size="s" leadingIcon="calendar" trailingIcon="expand-down" {...opener}>
            {text}
          </Button>
        )}
        {open &&
          floating(
            <Container variant="dropdown" size={custom ? 'l' : 's'} role="dialog" aria-label={label} className="max-w-full">
              <div className="flex gap-l">
                <ItemGroup variant="single" className="min-w-0 flex-1">
                  {presets.map((p) => (
                    <Item
                      key={p.id}
                      as="button"
                      selected={value === p.id}
                      data-selected={value === p.id || undefined}
                      onClick={() => choose(p.id)}
                    >
                      <ItemContent>
                        <ItemTitle>{p.label}</ItemTitle>
                      </ItemContent>
                    </Item>
                  ))}
                  {custom && (
                    <Item
                      as="button"
                      selected={ranged}
                      data-selected={ranged || undefined}
                      onClick={() => popup.current?.querySelector<HTMLElement>('[role="grid"] [tabindex="0"]')?.focus()}
                    >
                      <ItemContent>
                        <ItemTitle>{customName}</ItemTitle>
                      </ItemContent>
                    </Item>
                  )}
                </ItemGroup>
                {custom && (
                  <div className="shrink-0 border-l border-line pl-l">
                    <div className="w-56">{calendar}</div>
                  </div>
                )}
              </div>
            </Container>,
          )}
      </div>
    );
  }

  return (
    <div ref={root} className={clsx('relative inline-flex', className)}>
      <ButtonGroup size="s" label={label}>
        {presets.map((p) => (
          <Button key={p.id} pressed={value === p.id} onClick={() => choose(p.id)}>
            {p.label}
          </Button>
        ))}
        {custom && (
          <Button
            leadingIcon="calendar"
            pressed={ranged}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-label={ranged ? `${customName}: ${customText}` : single ? 'Custom Date' : 'Custom Period'}
            onClick={toggle}
          >
            {customText}
          </Button>
        )}
      </ButtonGroup>
      {open &&
        floating(
          <Container
            variant="dropdown"
            size="s"
            role="dialog"
            aria-label={single ? 'Custom Date' : 'Custom Period'}
            className="max-w-full"
          >
            {calendar}
          </Container>,
        )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Dashboard period: set in the page header, followed by every widget

/** The dates a value covers: a custom range as is, a preset by its `range` (`undefined` for a preset without one). */
export function resolvePeriod(value: PeriodValue, presets: PeriodPreset[]): DateRange | undefined {
  return isPeriodRange(value) ? value : presets.find((p) => p.id === value)?.range;
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const sameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

/**
 * The value a picker shows for a range of dates (the dashboard period): the preset that covers the same days (whole
 * months with `unit="month"`), or the range as a custom period. With `selection="single"` it is the range's last
 * day (month): a snapshot "as of" the end of the period.
 */
export function periodFromRange(
  range: DateRange,
  presets: PeriodPreset[],
  { unit = 'month', selection = 'range' }: { unit?: PeriodUnit; selection?: PeriodSelection } = {},
): PeriodValue {
  const trim = (d: Date) =>
    unit === 'month' ? new Date(d.getFullYear(), d.getMonth(), 1) : new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const same = unit === 'month' ? sameMonth : sameDay;
  const end = trim(range.end);
  const target = { start: selection === 'single' ? end : trim(range.start), end };
  const match = presets.find((p) => p.range && same(p.range.start, target.start) && same(p.range.end, target.end));
  return match ? match.id : target;
}

const DashboardPeriodContext = createContext<DateRange | null>(null);

/**
 * Hands the dashboard period (the `badge` picker in the page header) to the widgets inside it. `DashboardPage` sets
 * it from its `period` prop.
 */
export function DashboardPeriodProvider({ period, children }: { period?: DateRange | null; children?: ReactNode }) {
  return <DashboardPeriodContext.Provider value={period ?? null}>{children}</DashboardPeriodContext.Provider>;
}

/** The dashboard period around a widget, or `null` outside a dashboard (or one without a period). */
export function useDashboardPeriod() {
  return useContext(DashboardPeriodContext);
}

export interface WidgetPeriodOptions {
  /** The widget picker's presets. */
  presets: PeriodPreset[];
  /** The widget picker's `unit`. Default `month`. */
  unit?: PeriodUnit;
  /** The widget picker's `selection`. Default `range`. */
  selection?: PeriodSelection;
  /** The period outside a dashboard (or on a dashboard without a period). */
  defaultValue: PeriodValue;
}

/**
 * State for a widget's `PeriodPicker` that follows the dashboard period: the widget shows the dashboard period
 * (`periodFromRange`) until people pick another one for it; that choice lasts until the dashboard period changes,
 * then every widget follows the new one again. Returns `[value, onChange]` for the picker.
 */
export function useWidgetPeriod({ presets, unit = 'month', selection = 'range', defaultValue }: WidgetPeriodOptions) {
  const dashboard = useDashboardPeriod();
  // A widget's own choice belongs to the dashboard period it was made under.
  const key = dashboard ? `${dashboard.start.getTime()}-${dashboard.end.getTime()}` : '';
  const [own, setOwn] = useState<{ key: string; value: PeriodValue } | null>(null);
  const followed = dashboard ? periodFromRange(dashboard, presets, { unit, selection }) : defaultValue;
  const value = own && own.key === key ? own.value : followed;
  const onChange = (next: PeriodValue) => setOwn({ key, value: next });
  return [value, onChange] as const;
}
