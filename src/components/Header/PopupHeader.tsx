import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export interface PopupHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Popup or dropdown title. */
  title: string;
  /** Optional `xs` ghost icon buttons at the right side. */
  actions?: ReactNode;
}

/** Header of a popup or a dropdown: one title, optional small icon buttons, `line` bottom stroke. */
export function PopupHeader({ title, actions, className, ...rest }: PopupHeaderProps) {
  return (
    <div {...rest} className={clsx('flex h-height2 shrink-0 items-center gap-l border-b border-line bg-surface px-xl', className)}>
      <h3 className="min-w-0 flex-1 truncate text-h5 text-on-surface">{title}</h3>
      {actions && <div className="flex shrink-0 items-center gap-s">{actions}</div>}
    </div>
  );
}
