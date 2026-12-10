import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Button } from '../Button';
import { useConfirmation } from '../Container/Container';

export interface ModalFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Called by the outline Cancel button at the left side. Without it, no Cancel button. */
  onCancel?: () => void;
  /** Label of the Cancel button. Default "Cancel". */
  cancelLabel?: string;
  /**
   * Buttons at the right side, size `m`: the main button last (`success`, e.g. "Save"; `danger`,
   * e.g. "Delete"; or `primary`), optionally one `outline` button before it.
   */
  actions?: ReactNode;
}

/**
 * Footer of a modal: always visible, a `line` top stroke, Cancel at the left side, the main action at the right side.
 * In a confirmation modal it has no stroke.
 */
export function ModalFooter({ onCancel, cancelLabel = 'Cancel', actions, className, ...rest }: ModalFooterProps) {
  const confirmation = useConfirmation();
  return (
    <div
      {...rest}
      className={clsx(
        'flex h-height4 shrink-0 items-center gap-xl bg-surface px-xxl',
        !confirmation && 'border-t border-line',
        className,
      )}
    >
      {onCancel && <Button onClick={onCancel}>{cancelLabel}</Button>}
      <div className="ml-auto flex items-center gap-xl">{actions}</div>
    </div>
  );
}
