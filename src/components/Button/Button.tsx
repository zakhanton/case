import type { ButtonHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. See Button.spec.md for when to use each. */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
  /** Icon rendered before the label. */
  leadingIcon?: ReactNode;
  /** Icon rendered after the label. */
  trailingIcon?: ReactNode;
}

const base =
  'inline-flex items-center justify-center gap-l rounded-md font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-accent ' +
  'disabled:cursor-not-allowed';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-on-primary ' +
    'hover:bg-primary-hover hover:text-on-primary-hover ' +
    'active:bg-primary-pressed active:text-on-primary-pressed ' +
    'disabled:bg-primary-disabled disabled:text-on-primary-disabled',
  secondary:
    'bg-secondary text-on-secondary ' +
    'hover:bg-secondary-hover hover:text-on-secondary-hover ' +
    'active:bg-secondary-pressed active:text-on-secondary-pressed ' +
    'disabled:bg-secondary-disabled disabled:text-on-secondary-disabled',
  outline:
    'border border-line ' +
    'bg-outline text-on-outline ' +
    'hover:bg-outline-hover hover:text-on-outline-hover ' +
    'active:bg-outline-pressed active:text-on-outline-pressed ' +
    'disabled:border-line-disabled disabled:bg-outline-disabled disabled:text-on-outline-disabled',
  ghost:
    'bg-ghost text-on-ghost ' +
    'hover:bg-ghost-hover hover:text-on-ghost-hover ' +
    'active:bg-ghost-pressed active:text-on-ghost-pressed ' +
    'disabled:bg-ghost-disabled disabled:text-on-ghost-disabled',
  danger:
    'bg-danger text-on-danger ' +
    'hover:bg-danger-hover hover:text-on-danger-hover ' +
    'active:bg-danger-pressed active:text-on-danger-pressed ' +
    'disabled:bg-surface-disabled disabled:text-on-surface-disabled',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-height1-5 px-l text-body-s',
  md: 'h-height2 px-xl text-body-m',
  lg: 'h-height3 px-xxl text-body-l',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      {...rest}
    >
      {leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
}
