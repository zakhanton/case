import { useEffect, useId, useRef, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';
import { Container } from '../Container';
import { Field } from '../Input/Field';
import { boxBase, boxState, heightClasses, labelSizeFor, type InputSize } from '../Input/inputStyles';
import { Calendar } from './Calendar';
import {
  addDays,
  formatDate,
  maskDate,
  normalize,
  outOfRange,
  parseDate,
  patternFor,
  sameDay,
  type DateFormat,
  type DatePickerMode,
  type WeekStart,
} from './dateUtils';

export interface DatePickerProps {
  /** `day` (default) picks one day, `week` a whole week, `month` a month. */
  mode?: DatePickerMode;
  /** Selected period (controlled): the day, the first day of the week, or the first day of the month. `null` is empty. */
  value?: Date | null;
  /** Initial period (uncontrolled). */
  defaultValue?: Date | null;
  /** Called with the new period, normalized like `value`, or `null` when the field is cleared. */
  onChange?: (value: Date | null) => void;
  /**
   * How dates are typed and shown. Default `MM/DD/YYYY`. Month mode drops the day: `MM/YYYY`, `MM.YYYY`, `YYYY-MM`.
   * Only digits can be typed; separators are added automatically.
   */
  format?: DateFormat;
  /** First day of the week: `1` Monday (default), `0` Sunday. */
  weekStartsOn?: WeekStart;
  /** Earliest day that can be picked or typed. */
  min?: Date;
  /** Latest day that can be picked or typed. */
  max?: Date;
  /** `s` 24px, `m` 32px (default), `l` 48px, like Input. */
  size?: InputSize;
  /** Label above the field, sentence case. */
  label?: ReactNode;
  /** Shown while empty. Defaults to the format in lower case (`mm/dd/yyyy`). */
  placeholder?: string;
  /** `true` gives a `line-danger` stroke; a string also shows it as a caption. Overrides the built-in date check. */
  error?: boolean | string;
  disabled?: boolean;
  /** Today, for highlighting in the calendar. Defaults to the current date. */
  today?: Date;
  id?: string;
  className?: string;
}

/** Text shown for a period: the day, `start – end` for a week, or the month. */
function display(value: Date | null | undefined, mode: DatePickerMode, pattern: string) {
  if (!value) return '';
  if (mode === 'week') return `${formatDate(value, pattern)} – ${formatDate(addDays(value, 6), pattern)}`;
  return formatDate(value, pattern);
}

/**
 * A date field with a calendar dropdown. The date can be typed (digits only, masked to the format)
 * or picked in the calendar: a day, a week or a month.
 */
export function DatePicker({
  mode = 'day',
  value: valueProp,
  defaultValue = null,
  onChange,
  format = 'MM/DD/YYYY',
  weekStartsOn = 1,
  min,
  max,
  size = 'm',
  label,
  placeholder,
  error: errorProp,
  disabled,
  today,
  id: idProp,
  className,
}: DatePickerProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const pattern = patternFor(format, mode);
  const [inner, setInner] = useState<Date | null>(defaultValue ? normalize(defaultValue, mode, weekStartsOn) : null);
  const value = valueProp !== undefined ? valueProp : inner;
  const [text, setText] = useState(() => display(value, mode, pattern));
  const [typing, setTyping] = useState(false);
  const [checkError, setCheckError] = useState<string>();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState<Date>(() => value ?? today ?? new Date());
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Show the value in the field whenever it changes from outside, unless the user is typing.
  useEffect(() => {
    if (!typing) setText(display(value, mode, pattern));
  }, [value?.getTime(), mode, pattern]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (root.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  const commit = (next: Date | null) => {
    const normalized = next && normalize(next, mode, weekStartsOn);
    if (valueProp === undefined) setInner(normalized);
    if (normalized) setMonth(normalized);
    const changed = normalized ? !sameDay(normalized, value) : value != null;
    if (changed) onChange?.(normalized);
  };

  const rangeMessage = 'Enter a date in the allowed range';
  const invalidMessage = 'Enter a valid date';

  const onType = (e: ChangeEvent<HTMLInputElement>) => {
    const deleting = e.target.value.length < text.length;
    const masked = maskDate(e.target.value, pattern, !deleting);
    setText(masked);
    setCheckError(undefined);
    const parsed = parseDate(masked, pattern);
    if (parsed && !outOfRange(parsed, mode, weekStartsOn, min, max)) commit(parsed);
  };

  const onFocus = () => {
    setTyping(true);
    // A week is typed as any one of its days; start from its first day.
    if (mode === 'week' && value) setText(formatDate(value, pattern));
  };

  /** Checks the typed text when the user leaves the picker. */
  const validate = () => {
    if (!text) {
      commit(null);
      setCheckError(undefined);
      return;
    }
    const parsed = parseDate(text, pattern);
    if (!parsed) return setCheckError(invalidMessage);
    if (outOfRange(parsed, mode, weekStartsOn, min, max)) return setCheckError(rangeMessage);
    setCheckError(undefined);
    setText(display(normalize(parsed, mode, weekStartsOn), mode, pattern));
  };

  // Leaving the field shows a valid date in its display form (a week as its range); errors wait until focus leaves the picker.
  const onInputBlur = () => {
    setTyping(false);
    const parsed = parseDate(text, pattern);
    if (parsed && !outOfRange(parsed, mode, weekStartsOn, min, max)) setText(display(normalize(parsed, mode, weekStartsOn), mode, pattern));
  };

  // Focus moving between the field, its button and the calendar is not leaving the picker.
  const onLeave = (e: FocusEvent<HTMLDivElement>) => {
    if (!root.current?.contains(e.relatedTarget as Node | null)) validate();
  };

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && !open) {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onPick = (next: Date) => {
    commit(next);
    setCheckError(undefined);
    setText(display(next, mode, pattern));
    setOpen(false);
    input.current?.focus();
  };

  const error = errorProp ?? checkError;
  const caption = typeof error === 'string' && error ? error : undefined;
  const captionId = `${id}-caption`;
  const unit = mode === 'month' ? 'Month' : mode === 'week' ? 'Week' : 'Date';

  return (
    <Field label={label} labelSize={labelSizeFor(size)} htmlFor={id} caption={caption} captionId={captionId} className={className}>
      <div
        ref={root}
        className="relative w-full"
        onBlur={onLeave}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            setOpen(false);
            input.current?.focus();
          }
        }}
      >
        <div className={clsx(boxBase, heightClasses[size], boxState({ error: !!error, disabled, active: open }))}>
          <input
            ref={input}
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            disabled={disabled}
            value={text}
            placeholder={placeholder ?? pattern.toLowerCase()}
            onChange={onType}
            onFocus={onFocus}
            onBlur={onInputBlur}
            onKeyDown={onInputKey}
            aria-invalid={error ? true : undefined}
            aria-describedby={caption ? captionId : undefined}
            className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-none placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:placeholder:text-on-surface-disabled"
          />
            <IconButton
              variant="ghost"
              size="xs"
              icon="calendar"
              label={`Choose ${unit}`}
              aria-haspopup="dialog"
              aria-expanded={open}
              disabled={disabled}
              onClick={() => setOpen((o) => !o)}
              className="-mr-xs"
            />
        </div>
        {open && (
          <Container variant="dropdown" size="s" role="dialog" aria-label={`Choose ${unit}`} className="absolute top-full left-0 z-20 mt-s">
            <Calendar
              autoFocus
              mode={mode}
              value={value}
              onChange={onPick}
              month={month}
              onMonthChange={setMonth}
              weekStartsOn={weekStartsOn}
              min={min}
              max={max}
              today={today}
            />
          </Container>
        )}
      </div>
    </Field>
  );
}
