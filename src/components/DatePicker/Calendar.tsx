import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';
import {
  addDays,
  addMonths,
  monthGrid,
  normalize,
  outOfRange,
  sameDay,
  sameMonth,
  startOfDay,
  startOfMonth,
  type DatePickerMode,
  type WeekStart,
} from './dateUtils';

export interface CalendarProps {
  /** `day` picks one day, `week` a whole week (one row), `month` a month from a 3 × 4 grid. Default `day`. */
  mode?: DatePickerMode;
  /** Selected period: the day, the first day of the week, or the first day of the month. */
  value?: Date | null;
  /** Called with the picked period, normalized like `value`. */
  onChange?: (value: Date) => void;
  /** Shown month (`day`, `week`) or year (`month`), controlled. Any date inside it. */
  month?: Date;
  /** Called when the shown month or year changes (arrows, keyboard). */
  onMonthChange?: (month: Date) => void;
  /** First day of the week: `1` Monday (default), `0` Sunday. */
  weekStartsOn?: WeekStart;
  /** Earliest day that can be picked. Periods with no day in range are disabled. */
  min?: Date;
  /** Latest day that can be picked. */
  max?: Date;
  /** Moves focus to the selected (or today's) cell on mount, for keyboard use when opened from a `DatePicker`. */
  autoFocus?: boolean;
  /** Today, for highlighting. Defaults to the current date; set it for stable previews. */
  today?: Date;
  className?: string;
}

const key = (d: Date) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const monthName = (d: Date, style: 'long' | 'short') => d.toLocaleString('en-US', { month: style });

/** Weekday labels from `weekStart`: Mo Tu We … */
const weekdays = (weekStart: WeekStart) =>
  Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 7 + weekStart + i).toLocaleString('en-US', { weekday: 'short' }).slice(0, 2));

/** Day and month cells: regular weight, focus ring as Button. */
const cellBase =
  'rounded-md text-body-m tabular-nums transition-colors ' +
  'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-accent ' +
  'disabled:cursor-not-allowed';
const cell = clsx(cellBase, 'inline-flex items-center justify-center');
const primary = 'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed';
/** Ghost button colors; days outside the shown month get `on-surface-muted` text. */
const ghost = (muted = false) =>
  clsx(
    'bg-ghost hover:bg-ghost-hover active:bg-ghost-pressed disabled:bg-ghost-disabled disabled:text-on-ghost-disabled',
    muted ? 'text-on-surface-muted' : 'text-on-ghost',
  );

/**
 * A month of days (or a year of months) to pick from. Used inside `DatePicker`; can also stand alone,
 * e.g. inline in a panel.
 */
export function Calendar({
  mode = 'day',
  value,
  onChange,
  month: monthProp,
  onMonthChange,
  weekStartsOn = 1,
  min,
  max,
  autoFocus,
  today: todayProp,
  className,
}: CalendarProps) {
  const today = startOfDay(todayProp ?? new Date());
  const [innerMonth, setInnerMonth] = useState(() => startOfMonth(value ?? today));
  const view = startOfMonth(monthProp ?? innerMonth);
  const [focus, setFocus] = useState(() => normalize(value ?? today, mode, weekStartsOn));
  const grid = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(Boolean(autoFocus));

  // Keep the focusable cell inside the shown month or year.
  const inView = mode === 'month' ? focus.getFullYear() === view.getFullYear() : monthGrid(view, weekStartsOn).flat().some((d) => sameDay(d, focus));
  const focusDate = inView ? focus : normalize(value && (mode === 'month' ? value.getFullYear() === view.getFullYear() : sameMonth(value, view)) ? value : view, mode, weekStartsOn);

  useEffect(() => {
    if (value) setFocus(normalize(value, mode, weekStartsOn));
  }, [value?.getTime(), mode, weekStartsOn]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
  });

  const setView = (next: Date) => {
    const m = startOfMonth(next);
    if (monthProp === undefined) setInnerMonth(m);
    onMonthChange?.(m);
  };

  const step = mode === 'month' ? 12 : 1;
  const prevDisabled = !!min && (mode === 'month' ? view.getFullYear() <= min.getFullYear() : view <= startOfMonth(min));
  const nextDisabled = !!max && (mode === 'month' ? view.getFullYear() >= max.getFullYear() : view >= startOfMonth(max));

  const pick = (d: Date) => {
    if (outOfRange(d, mode, weekStartsOn, min, max)) return;
    const next = normalize(d, mode, weekStartsOn);
    setFocus(next);
    if (mode === 'day' && !sameMonth(d, view)) setView(d);
    onChange?.(next);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const moves: Record<string, number> =
      mode === 'month'
        ? { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }
        : mode === 'week'
          ? { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -7, ArrowRight: 7 }
          : { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let next: Date | undefined;
    if (e.key in moves) next = mode === 'month' ? addMonths(focusDate, moves[e.key]) : addDays(focusDate, moves[e.key]);
    else if (e.key === 'PageUp') next = addMonths(focusDate, -step);
    else if (e.key === 'PageDown') next = addMonths(focusDate, step);
    else if (e.key === 'Home' && mode === 'day') next = addDays(focusDate, -((focusDate.getDay() - weekStartsOn + 7) % 7));
    else if (e.key === 'End' && mode === 'day') next = addDays(focusDate, 6 - ((focusDate.getDay() - weekStartsOn + 7) % 7));
    if (!next) return;
    e.preventDefault();
    next = normalize(next, mode, weekStartsOn);
    moveFocus.current = true;
    setFocus(next);
    const visible = mode === 'month' ? next.getFullYear() === view.getFullYear() : monthGrid(view, weekStartsOn).flat().some((d) => sameDay(d, next));
    // Weeks move the view when the focused week has no day of the shown month left.
    const weekLeaves = mode === 'week' && !sameMonth(next, view) && !sameMonth(addDays(next, 6), view);
    if (!visible || weekLeaves || (mode === 'day' && !sameMonth(next, view))) setView(mode === 'week' && next < view ? addDays(next, 6) : next);
  };

  const title = mode === 'month' ? String(view.getFullYear()) : `${monthName(view, 'long')} ${view.getFullYear()}`;
  const unit = mode === 'month' ? 'Year' : 'Month';

  return (
    <div className={clsx('flex w-full flex-col gap-s', className)}>
      <div className="flex h-height2 items-center gap-s">
        <h3 aria-live="polite" className="min-w-0 flex-1 truncate px-l text-h5 text-on-surface">
          {title}
        </h3>
        <IconButton variant="ghost" size="s" icon="expand-left" label={`Previous ${unit}`} disabled={prevDisabled} onClick={() => setView(addMonths(view, -step))} />
        <IconButton variant="ghost" size="s" icon="expand-right" label={`Next ${unit}`} disabled={nextDisabled} onClick={() => setView(addMonths(view, step))} />
      </div>

      <div ref={grid} role="grid" aria-label={title} onKeyDown={onKeyDown} className="flex flex-col gap-xs">
        {mode === 'month' ? (
          <MonthGrid year={view.getFullYear()} value={value} focus={focusDate} today={today} disabled={(d) => outOfRange(d, mode, weekStartsOn, min, max)} onPick={pick} />
        ) : (
          <>
            <div role="row" className="grid grid-cols-7">
              {weekdays(weekStartsOn).map((w) => (
                <span key={w} role="columnheader" aria-label={w} className="flex h-height1-5 items-center justify-center text-body-s text-on-surface-muted">
                  {w}
                </span>
              ))}
            </div>
            {monthGrid(view, weekStartsOn).map((week) =>
              mode === 'week' ? (
                <WeekRow key={key(week[0])} week={week} view={view} value={value} focus={focusDate} today={today} disabled={outOfRange(week[0], mode, weekStartsOn, min, max)} onPick={pick} />
              ) : (
                <div key={key(week[0])} role="row" className="grid grid-cols-7">
                  {week.map((d) => {
                    const selected = sameDay(d, value);
                    const disabled = outOfRange(d, mode, weekStartsOn, min, max);
                    return (
                      <span key={key(d)} role="gridcell" aria-selected={selected} className="flex justify-center">
                        <button
                          type="button"
                          tabIndex={sameDay(d, focusDate) ? 0 : -1}
                          disabled={disabled}
                          aria-label={d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                          aria-current={sameDay(d, today) ? 'date' : undefined}
                          onClick={() => pick(d)}
                          className={clsx(
                            cell,
                            'size-height2',
                            selected ? primary : ghost(!sameMonth(d, view)),
                            !selected && sameDay(d, today) && 'border border-line',
                          )}
                        >
                          {d.getDate()}
                        </button>
                      </span>
                    );
                  })}
                </div>
              ),
            )}
          </>
        )}
      </div>
    </div>
  );
}

/** Week mode: the whole row is one button, so hover and selection cover the week. */
function WeekRow({
  week,
  view,
  value,
  focus,
  today,
  disabled,
  onPick,
}: {
  week: Date[];
  view: Date;
  value?: Date | null;
  focus: Date;
  today: Date;
  disabled: boolean;
  onPick: (d: Date) => void;
}) {
  const selected = sameDay(week[0], value);
  const label = (d: Date) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return (
    <div role="row">
      <button
        type="button"
        role="gridcell"
        aria-selected={selected}
        aria-label={`Week of ${label(week[0])} to ${label(week[6])}`}
        tabIndex={sameDay(week[0], focus) ? 0 : -1}
        disabled={disabled}
        onClick={() => onPick(week[0])}
        className={clsx(cellBase, 'grid h-height2 w-full grid-cols-7', selected ? primary : ghost())}
      >
        {week.map((d) => (
          <span
            key={key(d)}
            aria-current={sameDay(d, today) ? 'date' : undefined}
            className={clsx(
              'mx-auto flex size-height2 items-center justify-center rounded-md',
              sameDay(d, today) && (selected ? 'border border-line-inverse' : 'border border-line'),
              !selected && !disabled && !sameMonth(d, view) && 'text-on-surface-muted',
            )}
          >
            {d.getDate()}
          </span>
        ))}
      </button>
    </div>
  );
}

/** Month mode: Jan … Dec in 4 rows of 3. */
function MonthGrid({
  year,
  value,
  focus,
  today,
  disabled,
  onPick,
}: {
  year: number;
  value?: Date | null;
  focus: Date;
  today: Date;
  disabled: (d: Date) => boolean;
  onPick: (d: Date) => void;
}) {
  const months = Array.from({ length: 12 }, (_, i) => new Date(year, i, 1));
  return (
    <>
      {[0, 3, 6, 9].map((row) => (
        <div key={row} role="row" className="grid grid-cols-3 gap-xs">
          {months.slice(row, row + 3).map((m) => {
            const selected = sameMonth(m, value);
            return (
              <span key={m.getMonth()} role="gridcell" aria-selected={selected} className="flex">
                <button
                  type="button"
                  tabIndex={sameMonth(m, focus) ? 0 : -1}
                  disabled={disabled(m)}
                  aria-label={`${monthName(m, 'long')} ${year}`}
                  aria-current={sameMonth(m, today) ? 'date' : undefined}
                  onClick={() => onPick(m)}
                  className={clsx(cell, 'h-height2 w-full', selected ? primary : ghost(), !selected && sameMonth(m, today) && 'border border-line')}
                >
                  {monthName(m, 'short')}
                </button>
              </span>
            );
          })}
        </div>
      ))}
    </>
  );
}
