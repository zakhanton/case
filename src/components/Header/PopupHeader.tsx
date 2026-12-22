import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export interface PopupHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Popup or dropdown title. */
  title: string;
  /** Optional `s` ghost icon buttons at the right side, one `Switch` that changes the popup's mode ("Select multiple"), or one `s` ghost `Button` that adds to its list ("New Filter"). */
  actions?: ReactNode;
  /** Adds a 1px `line` bottom stroke. Off by default (the body's scroll shade marks hidden content). */
  divider?: boolean;
}

/** Header of a popup or a dropdown: one title, optional small icon buttons. No stroke unless `divider` is set. */
export function PopupHeader({ title, actions, divider, className, ...rest }: PopupHeaderProps) {
  return (
    <div {...rest} className={clsx('flex h-height2 shrink-0 items-center gap-l bg-surface px-xl', divider && 'border-b border-line', className)}>
      <h3 className="min-w-0 flex-1 truncate text-h5 text-on-surface">{title}</h3>
      {actions && <div className="flex shrink-0 items-center gap-s">{actions}</div>}
    </div>
  );
}
