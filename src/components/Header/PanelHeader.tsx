import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';
import { useConfirmation } from '../Container/Container';

export interface PanelHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Modal or drawer title. */
  title: string;
  /** Optional line under the title. Makes the header taller (height4 instead of height3). Not shown in a confirmation modal. */
  subtitle?: string;
  /** Id of the title, to name the modal or drawer with `aria-labelledby`. */
  titleId?: string;
  /** Called by the close button. Not shown in a confirmation modal. */
  onClose?: () => void;
  /** Accessible name and tooltip of the close button. Default "Close". */
  closeLabel?: string;
  /** Optional ghost `s` icon button, placed before the close button. Not shown in a confirmation modal. */
  action?: ReactNode;
}

/**
 * Header of a modal or a drawer: title, optional subtitle, close button, `line` bottom stroke.
 * In a confirmation modal: one centered title line (no subtitle), no icon buttons, no stroke.
 */
export function PanelHeader({
  title,
  subtitle,
  titleId,
  onClose,
  closeLabel = 'Close',
  action,
  className,
  ...rest
}: PanelHeaderProps) {
  const confirmation = useConfirmation();
  // A confirmation modal header is one line: the title only.
  if (confirmation) subtitle = undefined;
  return (
    <div
      {...rest}
      className={clsx(
        'flex shrink-0 items-center gap-xxl px-xxl',
        confirmation ? 'text-center' : 'border-b border-line',
        subtitle ? 'h-height4' : 'h-height3',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 id={titleId} className="truncate text-h4 text-on-surface">
          {title}
        </h2>
        {subtitle && <p className="truncate text-body-s text-on-surface-muted">{subtitle}</p>}
      </div>
      {!confirmation && (
        <div className="flex shrink-0 items-center gap-s">
          {action}
          <IconButton icon="close-round" label={closeLabel} variant="ghost" size="s" onClick={onClose} />
        </div>
      )}
    </div>
  );
}
