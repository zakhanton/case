import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';
import { Icon, type IconName } from '../Icon';

export type ToastVariant = 'success' | 'warning' | 'danger' | 'accent';
export const toastVariants: ToastVariant[] = ['success', 'warning', 'danger', 'accent'];

/** Status icon per variant: regular ring icons, colored with the `on-primary-*` tokens. */
const status: Record<ToastVariant, { icon: IconName; className: string }> = {
  success: { icon: 'check-ring', className: 'text-on-primary-success' },
  // The pack has no regular warning icon: `info` upside down is an exclamation mark in a ring.
  warning: { icon: 'info', className: 'rotate-180 text-on-primary-warning' },
  danger: { icon: 'close-ring', className: 'text-on-primary-danger' },
  accent: { icon: 'info', className: 'text-on-primary-accent' },
};

/** Default time on screen, in milliseconds. */
export const TOAST_DURATION = 5000;

export interface ToastProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Status: `success`, `warning`, `danger` (error) or `accent` (informational). Default `accent`. */
  variant?: ToastVariant;
  /** Sentence-case text; wraps to more lines past the 480px max width. */
  message: ReactNode;
  /** Optional size `s` `primary` `Button` after the message ("View", "Undo"). */
  action?: ReactNode;
  /**
   * Milliseconds until the toast closes itself; the line along the bottom edge counts down.
   * Paused while hovered or focused. `0` turns auto close off (no line).
   */
  duration?: number;
  /** Called by the close button and when the countdown ends. */
  onClose?: () => void;
  /** Accessible name and tooltip of the close button. Default "Close". */
  closeLabel?: string;
}

/** Remaining share of the countdown (1 → 0), paused while `paused` is true. */
function useCountdown(duration: number, paused: boolean, onEnd?: () => void) {
  const [left, setLeft] = useState(1);
  const remaining = useRef(duration);
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    if (duration <= 0 || paused) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      remaining.current = Math.max(0, remaining.current - (now - last));
      last = now;
      setLeft(remaining.current / duration);
      if (remaining.current === 0) end.current?.();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, paused]);

  return left;
}

/** Line along the bottom edge: `line-inverse` track, `on-primary` bar for the time left, shrinking to the left. */
function CountdownLine({ left }: { left: number }) {
  // SVG user units (0..1), not CSS sizes: the svg stretches to the toast width.
  return (
    <svg
      viewBox="0 0 1 1"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 w-full"
      aria-hidden="true"
    >
      <rect width="1" height="1" className="fill-line-inverse" />
      <rect width={left} height="1" className="fill-on-primary" />
    </svg>
  );
}

/**
 * Short notice at the top center of the page, on the contrasting `primary` background: status icon,
 * message, optional action, close button, and a countdown line along the bottom edge. Show it through `useToast()`.
 */
export function Toast({
  variant = 'accent',
  message,
  action,
  duration = TOAST_DURATION,
  onClose,
  closeLabel = 'Close',
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...rest
}: ToastProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const left = useCountdown(duration, hovered || focused, onClose);
  const { icon, className: iconClass } = status[variant];

  return (
    <div
      role={variant === 'danger' ? 'alert' : 'status'}
      {...rest}
      onMouseEnter={(e) => (setHovered(true), onMouseEnter?.(e))}
      onMouseLeave={(e) => (setHovered(false), onMouseLeave?.(e))}
      onFocus={(e) => (setFocused(true), onFocus?.(e))}
      onBlur={(e) => (setFocused(false), onBlur?.(e))}
      className={clsx(
        'pointer-events-auto relative flex min-h-height3 max-w-width30 items-start gap-l overflow-hidden rounded-lg bg-primary py-l pr-l pl-xl text-on-primary shadow-lg',
        className,
      )}
    >
      <div className="flex h-height2 shrink-0 items-center">
        <Icon name={icon} className={iconClass} />
      </div>
      <p className="min-w-0 flex-1 py-m text-body-m">{message}</p>
      {action && <div className="flex h-height2 shrink-0 items-center">{action}</div>}
      <IconButton icon="close-round" label={closeLabel} variant="primary" onClick={onClose} />
      {duration > 0 && <CountdownLine left={left} />}
    </div>
  );
}
