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
  'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cs-border-accent ' +
  'disabled:cursor-not-allowed';

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-cs-primary-background-default text-cs-primary-foreground-default ' +
    'hover:bg-cs-primary-background-hover hover:text-cs-primary-foreground-hover ' +
    'active:bg-cs-primary-background-pressed active:text-cs-primary-foreground-pressed ' +
    'disabled:bg-cs-primary-background-disabled disabled:text-cs-primary-foreground-disabled',
  secondary:
    'bg-cs-secondary-background-default text-cs-secondary-foreground-default ' +
    'hover:bg-cs-secondary-background-hover hover:text-cs-secondary-foreground-hover ' +
    'active:bg-cs-secondary-background-pressed active:text-cs-secondary-foreground-pressed ' +
    'disabled:bg-cs-secondary-background-disabled disabled:text-cs-secondary-foreground-disabled',
  outline:
    'border border-cs-border-default ' +
    'bg-cs-outline-background-default text-cs-outline-forground-default ' +
    'hover:bg-cs-outline-background-hover hover:text-cs-outline-forground-hover ' +
    'active:bg-cs-outline-background-pressed active:text-cs-outline-forground-pressed ' +
    'disabled:border-cs-border-disabled disabled:bg-cs-outline-background-disabled disabled:text-cs-outline-forground-diabled',
  ghost:
    'bg-cs-ghost-background-default text-cs-ghost-foreground-default ' +
    'hover:bg-cs-ghost-background-hover hover:text-cs-ghost-foreground-hover ' +
    'active:bg-cs-ghost-background-pressed active:text-cs-ghost-foreground-pressed ' +
    'disabled:bg-cs-ghost-background-disabled disabled:text-cs-ghost-foreground-disabled',
  danger:
    'bg-cs-danger-background-default text-cs-danger-foreground-default ' +
    'hover:bg-cs-danger-background-hover hover:text-cs-danger-foreground-hover ' +
    'active:bg-cs-danger-background-pressed active:text-cs-danger-foreground-pressed ' +
    'disabled:bg-cs-background-disabled disabled:text-cs-foreground-disabled',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-6 text-base',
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
