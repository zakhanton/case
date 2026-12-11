import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Icon, type IconName } from '../Icon';

export type AlertVariant = 'info' | 'warning' | 'danger' | 'success';
export const alertVariants: AlertVariant[] = ['info', 'warning', 'danger', 'success'];

/** Background and status icon per variant. Icons match Toast: regular ring icons. */
const variants: Record<AlertVariant, { box: string; icon: IconName; iconClass: string }> = {
  info: { box: 'bg-surface-accent', icon: 'info', iconClass: 'text-on-surface-accent' },
  // The pack has no regular warning icon: `info` upside down is an exclamation mark in a ring.
  warning: { box: 'bg-surface-warning', icon: 'info', iconClass: 'rotate-180 text-on-surface-warning' },
  danger: { box: 'bg-surface-danger', icon: 'close-ring', iconClass: 'text-on-surface-danger' },
  success: { box: 'bg-surface-success', icon: 'check-ring', iconClass: 'text-on-surface-success' },
};

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Status: `info` (default), `warning`, `danger` or `success`. Sets the background and the icon. */
  variant?: AlertVariant;
  /** Short title in sentence case, one line of `body-m` medium. */
  title: ReactNode;
  /** Optional text under the title, `body-m` regular; wraps freely. */
  description?: ReactNode;
  /** Optional size `s` buttons under the text, left aligned (`outline`, or `primary` for the main one). */
  actions?: ReactNode;
}

/**
 * Inline message inside a page, modal or popup: status icon, title, text and optional buttons.
 * Fills the width of its container.
 */
export function Alert({ variant = 'info', title, description, actions, className, ...rest }: AlertProps) {
  const { box, icon, iconClass } = variants[variant];
  return (
    <div
      role={variant === 'danger' || variant === 'warning' ? 'alert' : 'status'}
      {...rest}
      className={clsx('flex w-full items-start gap-l rounded-lg px-xxl py-xl text-on-surface', box, className)}
    >
      {/* height of one body-m line (20px), so the 16px icon centers on the title */}
      <span className="flex h-5 shrink-0 items-center">
        <Icon name={icon} className={iconClass} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-xs">
        <div className="text-body-m font-medium">{title}</div>
        {description && <div className="text-body-m text-on-surface-muted">{description}</div>}
        {actions && <div className="mt-l flex flex-wrap items-center gap-l">{actions}</div>}
      </div>
    </div>
  );
}
