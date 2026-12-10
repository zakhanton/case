import { createContext } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'outline'
  | 'ghost'
  | 'ghost-action'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'discovery';

export const buttonVariants: ButtonVariant[] = [
  'primary',
  'outline',
  'ghost',
  'ghost-action',
  'accent',
  'success',
  'warning',
  'danger',
  'discovery',
];

/** Colors for the dot in the top right corner. */
export type ButtonDotColor = 'accent' | 'success' | 'warning' | 'danger' | 'discovery';
export const buttonDotColors: ButtonDotColor[] = ['accent', 'success', 'warning', 'danger', 'discovery'];

/** Shared button classes. Corners are set per component: `rounded-md` (IconButton `round`: `rounded-full`). */
export const base =
  'relative inline-flex shrink-0 items-center justify-center whitespace-nowrap font-medium transition-colors ' +
  'focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-accent ' +
  'disabled:cursor-not-allowed';

/**
 * Each set: default + hover/pressed, and disabled. Sets without their own disabled tokens
 * (accent, success, warning, danger, discovery) use `secondary-disabled`, as Badge does.
 */
export const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary hover:bg-primary-hover hover:text-on-primary-hover ' +
    'active:bg-primary-pressed active:text-on-primary-pressed ' +
    'disabled:bg-primary-disabled disabled:text-on-primary-disabled',
  outline:
    'border border-line bg-outline text-on-outline hover:bg-outline-hover hover:text-on-outline-hover ' +
    'active:bg-outline-pressed active:text-on-outline-pressed ' +
    'disabled:border-line-disabled disabled:bg-outline-disabled disabled:text-on-outline-disabled',
  ghost:
    'bg-ghost text-on-ghost hover:bg-ghost-hover hover:text-on-ghost-hover ' +
    'active:bg-ghost-pressed active:text-on-ghost-pressed ' +
    'disabled:bg-ghost-disabled disabled:text-on-ghost-disabled',
  'ghost-action':
    'bg-ghost-action text-on-ghost-action hover:bg-ghost-action-hover hover:text-on-ghost-action-hover ' +
    'active:bg-ghost-action-pressed active:text-on-ghost-action-pressed ' +
    'disabled:bg-ghost-action-disabled disabled:text-on-ghost-action-disabled',
  accent:
    'bg-accent text-on-accent hover:bg-accent-hover hover:text-on-accent-hover ' +
    'active:bg-accent-pressed active:text-on-accent-pressed ' +
    'disabled:bg-secondary-disabled disabled:text-on-secondary-disabled',
  success:
    'bg-success text-on-success hover:bg-success-hover hover:text-on-success-hover ' +
    'active:bg-success-pressed active:text-on-success-pressed ' +
    'disabled:bg-secondary-disabled disabled:text-on-secondary-disabled',
  warning:
    'bg-warning text-on-warning hover:bg-warning-hover hover:text-on-warning-hover ' +
    'active:bg-warning-pressed active:text-on-warning-pressed ' +
    'disabled:bg-secondary-disabled disabled:text-on-secondary-disabled',
  danger:
    'bg-danger text-on-danger hover:bg-danger-hover hover:text-on-danger-hover ' +
    'active:bg-danger-pressed active:text-on-danger-pressed ' +
    'disabled:bg-secondary-disabled disabled:text-on-secondary-disabled',
  discovery:
    'bg-discovery text-on-discovery hover:bg-discovery-hover hover:text-on-discovery-hover ' +
    'active:bg-discovery-pressed active:text-on-discovery-pressed ' +
    'disabled:bg-secondary-disabled disabled:text-on-secondary-disabled',
};

/** Outline toggle in the On state: secondary colors, same `line` stroke. */
export const toggleOnClasses =
  'border border-line bg-secondary text-on-secondary hover:bg-secondary-hover hover:text-on-secondary-hover ' +
  'active:bg-secondary-pressed active:text-on-secondary-pressed ' +
  'disabled:border-line-disabled disabled:bg-secondary-disabled disabled:text-on-secondary-disabled';

/** Segment of a ButtonGroup: square inner corners, 1px `line` divider from the shared borders. */
export const segmentClasses = 'rounded-none first:rounded-l-md last:rounded-r-md not-first:-ml-px';

export const dotClasses: Record<ButtonDotColor, string> = {
  accent: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  discovery: 'bg-discovery',
};

/** Dot centered on the top right corner, over the button edge, with a `surface` ring. */
export const dotBase =
  'pointer-events-none absolute top-0 right-0 z-10 size-2 translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface';

export type ButtonSize = 's' | 'm' | 'l';
export type IconButtonSize = 'xs' | ButtonSize;

export interface ButtonGroupContextValue {
  size?: ButtonSize;
}
/** Set by ButtonGroup: its buttons become outline segments of the group's size. */
export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);
