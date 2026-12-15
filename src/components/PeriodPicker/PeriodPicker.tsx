import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { Button, ButtonGroup } from '../Button';
import { Container } from '../Container';
import { Calendar, DAY_FORMAT, MONTH_FORMAT, formatDate, type DateRange, type WeekStart } from '../DatePicker';
import { Item, ItemContent, ItemGroup, ItemTitle } from '../Item';

export type PeriodPickerVariant = 'segmented' | 'dropdown';
export const periodPickerVariants: PeriodPickerVariant[] = ['segmented', 'dropdown'];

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
  /** The edge of the picker the popup lines up with: `start` (default; toolbar row) or `end` (compact header actions). */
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
  className,
}: PeriodPickerProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const ranged = isPeriodRange(value);
  const preset = ranged ? undefined : presets.find((p) => p.id === value);

  const popup = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  // Closes on a click outside or Escape; Escape returns focus to the button that opened it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!root.current?.contains(target) && !popup.current?.contains(target)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // The popup lives in `document.body` (a widget frame clips its content), fixed under the picker at the `align`
  // edge (the other edge where that one would leave the viewport); it follows the picker when anything scrolls.
  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }
    const place = () => {
      const box = root.current?.getBoundingClientRect();
      const width = popup.current?.offsetWidth ?? 0;
      if (!box) return;
      let left = align === 'end' ? box.right - width : box.left;
      // Flip to the other edge where the popup would leave the viewport.
      if (left + width > window.innerWidth) left = box.right - width;
      if (left < 0) left = box.left;
      setPosition({ top: box.bottom, left: Math.max(0, Math.min(left, window.innerWidth - width)) });
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open, align]);

  // The dropdown list takes focus on its selected item (the calendar focuses itself in the segmented variant).
  useEffect(() => {
    if (open && variant === 'dropdown') popup.current?.querySelector<HTMLElement>('[data-selected], button')?.focus();
  }, [open, variant]);

  const floating = (node: ReactNode) =>
    createPortal(
      <div ref={popup} className={clsx('fixed z-50 pt-s', !position && 'invisible')} style={position ?? undefined}>
        {node}
      </div>,
      document.body,
    );

  const choose = (next: PeriodValue) => {
    onChange(next);
    setOpen(false);
    trigger.current?.focus();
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
  if (variant === 'dropdown') {
    return (
      <div ref={root} className={clsx('relative inline-flex', className)}>
        <Button
          size="s"
          leadingIcon="calendar"
          trailingIcon="expand-down"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${label}: ${ranged ? customText : (preset?.label ?? '')}`}
          onClick={toggle}
        >
          {ranged ? customText : preset?.label}
        </Button>
        {open &&
          floating(
            <Container variant="dropdown" size={custom ? 'l' : 's'} role="dialog" aria-label={label}>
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
          <Container variant="dropdown" size="s" role="dialog" aria-label={single ? 'Custom Date' : 'Custom Period'}>
            {calendar}
          </Container>,
        )}
    </div>
  );
}
