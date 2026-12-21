import type { HTMLAttributes, MouseEventHandler } from 'react';
import clsx from 'clsx';
import { Icon, type IconName } from '../Icon';

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'ghost-action'
  | 'accent'
  | 'accent-muted'
  | 'success'
  | 'success-muted'
  | 'warning'
  | 'warning-muted'
  | 'danger'
  | 'danger-muted'
  | 'discovery'
  | 'discovery-muted'
  | 'in-use'
  | 'in-use-muted';

export type BadgeSize = 'xxs' | 'xs' | 's';

export const badgeVariants: BadgeVariant[] = [
  'primary',
  'secondary',
  'outline',
  'ghost',
  'ghost-action',
  'accent',
  'accent-muted',
  'success',
  'success-muted',
  'warning',
  'warning-muted',
  'danger',
  'danger-muted',
  'discovery',
  'discovery-muted',
  'in-use',
  'in-use-muted',
];

/** Muted sets: status badges (static), e.g. Leased, Overdue. */
export const statusVariants = badgeVariants.filter((v) => v.endsWith('-muted'));
/** Contrasting sets: action badges, which behave like small buttons. */
export const actionVariants = badgeVariants.filter((v) => !v.endsWith('-muted'));

export interface BadgeProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** Badge text. For a counter, the number. */
  label: string | number;
  /**
   * Semantic color set. Status badges use a `-muted` set; contrasting sets are for action
   * badges. Ignored when `counter` is set (counters are always `secondary`).
   */
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** Icon before the label, by name from the Icons tab. */
  leadingIcon?: IconName;
  /** Icon after the label, by name from the Icons tab. */
  trailingIcon?: IconName;
  /** Use the badge as a counter: `secondary` colors, static unless `interactive` is set. */
  counter?: boolean;
  /**
   * Show hover and pressed states. Defaults to `true` for action badges (contrasting sets) and
   * `false` for status badges (`-muted` sets) and counters.
   * Set `onClick` to render the badge as a button.
   */
  interactive?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

const colors: Record<BadgeVariant, { base: string; interactive: string; disabled: string }> = {
  primary: {
    base: 'bg-primary text-on-primary',
    interactive: 'hover:bg-primary-hover hover:text-on-primary-hover active:bg-primary-pressed active:text-on-primary-pressed',
    disabled: 'bg-primary-disabled text-on-primary-disabled',
  },
  secondary: {
    base: 'bg-secondary text-on-secondary',
    interactive: 'hover:bg-secondary-hover hover:text-on-secondary-hover active:bg-secondary-pressed active:text-on-secondary-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  outline: {
    base: 'bg-outline text-on-outline border border-line',
    interactive: 'hover:bg-outline-hover hover:text-on-outline-hover active:bg-outline-pressed active:text-on-outline-pressed',
    disabled: 'bg-outline-disabled text-on-outline-disabled border border-line-disabled',
  },
  ghost: {
    base: 'bg-ghost text-on-ghost',
    interactive: 'hover:bg-ghost-hover hover:text-on-ghost-hover active:bg-ghost-pressed active:text-on-ghost-pressed',
    disabled: 'bg-ghost-disabled text-on-ghost-disabled',
  },
  'ghost-action': {
    base: 'bg-ghost-action text-on-ghost-action',
    interactive: 'hover:bg-ghost-action-hover hover:text-on-ghost-action-hover active:bg-ghost-action-pressed active:text-on-ghost-action-pressed',
    disabled: 'bg-ghost-action-disabled text-on-ghost-action-disabled',
  },
  accent: {
    base: 'bg-accent text-on-accent',
    interactive: 'hover:bg-accent-hover hover:text-on-accent-hover active:bg-accent-pressed active:text-on-accent-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  'accent-muted': {
    base: 'bg-accent-muted text-on-accent-muted',
    interactive: 'hover:bg-accent-muted-hover hover:text-on-accent-muted-hover active:bg-accent-muted-pressed active:text-on-accent-muted-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  success: {
    base: 'bg-success text-on-success',
    interactive: 'hover:bg-success-hover hover:text-on-success-hover active:bg-success-pressed active:text-on-success-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  'success-muted': {
    base: 'bg-success-muted text-on-success-muted',
    interactive: 'hover:bg-success-muted-hover hover:text-on-success-muted-hover active:bg-success-muted-pressed active:text-on-success-muted-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  warning: {
    base: 'bg-warning text-on-warning',
    interactive: 'hover:bg-warning-hover hover:text-on-warning-hover active:bg-warning-pressed active:text-on-warning-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  'warning-muted': {
    base: 'bg-warning-muted text-on-warning-muted',
    interactive: 'hover:bg-warning-muted-hover hover:text-on-warning-muted-hover active:bg-warning-muted-pressed active:text-on-warning-muted-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  danger: {
    base: 'bg-danger text-on-danger',
    interactive: 'hover:bg-danger-hover hover:text-on-danger-hover active:bg-danger-pressed active:text-on-danger-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  'danger-muted': {
    base: 'bg-danger-muted text-on-danger-muted',
    interactive: 'hover:bg-danger-muted-hover hover:text-on-danger-muted-hover active:bg-danger-muted-pressed active:text-on-danger-muted-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  discovery: {
    base: 'bg-discovery text-on-discovery',
    interactive: 'hover:bg-discovery-hover hover:text-on-discovery-hover active:bg-discovery-pressed active:text-on-discovery-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  'discovery-muted': {
    base: 'bg-discovery-muted text-on-discovery-muted',
    interactive: 'hover:bg-discovery-muted-hover hover:text-on-discovery-muted-hover active:bg-discovery-muted-pressed active:text-on-discovery-muted-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  'in-use': {
    base: 'bg-in-use text-on-in-use',
    interactive: 'hover:bg-in-use-hover hover:text-on-in-use-hover active:bg-in-use-pressed active:text-on-in-use-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
  'in-use-muted': {
    base: 'bg-in-use-muted text-on-in-use-muted',
    interactive: 'hover:bg-in-use-muted-hover hover:text-on-in-use-muted-hover active:bg-in-use-muted-pressed active:text-on-in-use-muted-pressed',
    disabled: 'bg-secondary-disabled text-on-secondary-disabled',
  },
};

const sizes: Record<BadgeSize, { box: string; icon: 12 | 16 }> = {
  xxs: { box: 'h-height1 px-s gap-s text-body-s font-medium', icon: 12 },
  xs: { box: 'h-height1-25 px-m gap-s text-body-s font-medium', icon: 12 },
  s: { box: 'h-height1-5 px-l gap-s text-body-m', icon: 16 },
};

const base =
  'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-accent';

export function Badge({
  label,
  variant = 'primary',
  size = 's',
  leadingIcon,
  trailingIcon,
  counter = false,
  interactive,
  disabled = false,
  onClick,
  className,
  ...rest
}: BadgeProps) {
  const set = colors[counter ? 'secondary' : variant];
  const isInteractive = interactive ?? (!counter && !variant.endsWith('-muted'));
  const { box, icon } = sizes[size];
  const classes = clsx(
    base,
    box,
    disabled ? set.disabled : set.base,
    disabled ? 'cursor-not-allowed' : isInteractive && set.interactive,
    className,
  );
  const content = (
    <>
      {leadingIcon && <Icon name={leadingIcon} size={icon} />}
      {label}
      {trailingIcon && <Icon name={trailingIcon} size={icon} />}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={classes} disabled={disabled} onClick={onClick} {...rest}>
        {content}
      </button>
    );
  }
  return (
    <span className={classes} aria-disabled={disabled || undefined} {...rest}>
      {content}
    </span>
  );
}
