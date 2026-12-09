import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { IconButton } from '../Button';

export interface FloatingFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of selected items. The footer renders only while it is above 0. */
  count: number;
  /** Text of the count badge. Default: "{count} selected". */
  countLabel?: string;
  /**
   * Actions in the middle: size `m` `primary` `Button`s (`success` or `danger` only when asked for).
   * Separate groups with `FooterDivider`.
   */
  actions?: ReactNode;
  /** Called by the close button: cancels the selection. */
  onClose?: () => void;
  /** Accessible name and tooltip of the close button. Default "Cancel selection". */
  closeLabel?: string;
}

/**
 * Footer for pages, popups, dropdowns and drawers. Appears over the body, `xxl` from its edges,
 * only while items are selected: count badge, actions, close button.
 * Its parent (the `Container`, or the page body) must be `relative`.
 */
export function FloatingFooter({
  count,
  countLabel,
  actions,
  onClose,
  closeLabel = 'Cancel selection',
  className,
  ...rest
}: FloatingFooterProps) {
  if (count < 1) return null;
  return (
    <div
      role="toolbar"
      aria-label="Selection"
      {...rest}
      className={clsx(
        'absolute inset-x-xxl bottom-xxl z-10 flex h-height3 items-center gap-xl rounded-xl bg-primary pr-l pl-xl text-on-primary shadow-lg',
        className,
      )}
    >
      <Badge variant="outline" label={countLabel ?? `${count} selected`} interactive={false} />
      <div className="flex min-w-0 flex-1 items-center justify-center gap-l">{actions}</div>
      <IconButton icon="close-round" label={closeLabel} variant="primary" size="m" onClick={onClose} />
    </div>
  );
}

/** Vertical line between groups of actions in a `FloatingFooter`. */
export function FooterDivider({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      {...rest}
      className={clsx('h-height1-5 w-px shrink-0 bg-line-inverse', className)}
    />
  );
}
