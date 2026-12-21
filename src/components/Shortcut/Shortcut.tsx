import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Icon, type IconName } from '../Icon';

export type ShortcutSize = 'xxs' | 'xs' | 's';

export interface ShortcutProps extends HTMLAttributes<HTMLElement> {
  /** Key label: a letter, a word (`Ctrl`, `Enter`) or a symbol (`⌘`, `⇧`). */
  children?: string;
  /** Icon shown before the label (or alone), by name from the Icons tab. */
  icon?: IconName;
  size?: ShortcutSize;
}

const sizes: Record<ShortcutSize, { box: string; icon: 12 | 16 }> = {
  xxs: { box: 'h-height1 min-w-height1 px-xs text-body-s font-medium', icon: 12 },
  xs: { box: 'h-height1-25 min-w-height1-25 px-s text-body-s font-medium', icon: 12 },
  s: { box: 'h-height1-5 min-w-height1-5 px-s text-body-m font-medium', icon: 16 },
};

/** One keyboard key, rendered as `<kbd>`. */
export function Shortcut({ children, icon, size = 'xs', className, ...rest }: ShortcutProps) {
  const { box, icon: iconSize } = sizes[size];
  return (
    <kbd
      className={clsx(
        'pointer-events-none inline-flex w-fit shrink-0 items-center justify-center gap-s rounded-sm font-sans whitespace-nowrap select-none',
        'bg-surface-muted text-on-surface-muted',
        box,
        className,
      )}
      {...rest}
    >
      {icon && <Icon name={icon} size={iconSize} />}
      {children}
    </kbd>
  );
}

export interface ShortcutGroupProps extends HTMLAttributes<HTMLElement> {
  /** `Shortcut` keys, optionally with separators such as `+` or `then` between them. */
  children: ReactNode;
}

/** A key combination: several `Shortcut` keys in a row, `gap-s` apart. */
export function ShortcutGroup({ children, className, ...rest }: ShortcutGroupProps) {
  return (
    <kbd className={clsx('inline-flex items-center gap-s font-sans text-body-s text-on-surface-muted', className)} {...rest}>
      {children}
    </kbd>
  );
}
