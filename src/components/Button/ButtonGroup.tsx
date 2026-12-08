import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { ButtonGroupContext, type ButtonSize } from './buttonStyles';

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** `Button` and `IconButton` segments. They always use `outline`, whatever their `variant`. */
  children: ReactNode;
  /** Size of every segment. Defaults to `m`. */
  size?: ButtonSize;
  /** Accessible name of the group, e.g. "View". */
  label?: string;
}

/** Segmented outline buttons, separated by 1px `line` dividers. */
export function ButtonGroup({ children, size = 'm', label, className, ...rest }: ButtonGroupProps) {
  return (
    <ButtonGroupContext.Provider value={{ size }}>
      <div role="group" aria-label={label} className={clsx('inline-flex items-center', className)} {...rest}>
        {children}
      </div>
    </ButtonGroupContext.Provider>
  );
}
