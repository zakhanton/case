import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Current page name. */
  title: string;
  /**
   * Shows the back button. Set it only when a previous page exists.
   * Called when the back button is clicked.
   */
  onBack?: () => void;
  /**
   * First text layer, before the title, in `on-surface-disabled`: the previous page name (with `onBack`), or the
   * section or list the page belongs to (without it: "Operational Budgets" before "Internal · 2027").
   */
  backTitle?: string;
  /**
   * A control attached to the title, right after it (`gap-xs`), so it reads as part of the title: a size `s`
   * `ghost` `IconButton` with `expand-down` that switches what the page shows (stage and year of a budget list).
   */
  titleAction?: ReactNode;
  /** Size `s` badges for actions or more information, right after the title. */
  badges?: ReactNode;
  /** Up to 3 size `m` buttons at the right side. For more actions, end with a "More" icon button. */
  actions?: ReactNode;
}

/** The top of a page: back button, title, badges and actions. */
export function PageHeader({
  title,
  onBack,
  backTitle,
  titleAction,
  badges,
  actions,
  className,
  ...rest
}: PageHeaderProps) {
  return (
    <header {...rest} className={clsx('flex h-height4 shrink-0 items-center gap-xxl bg-surface px-xxl', className)}>
      {onBack && (
        <IconButton
          icon="expand-left"
          label={backTitle ? `Back to ${backTitle}` : 'Back'}
          variant="outline"
          size="m"
          onClick={onBack}
        />
      )}
      <div className="flex min-w-0 items-center gap-xs">
        <h1 className="flex min-w-0 items-center gap-l text-h3">
          {backTitle && <span className="shrink-0 text-on-surface-disabled">{backTitle}</span>}
          <span className="truncate text-on-surface">{title}</span>
        </h1>
        {titleAction && <div className="flex shrink-0 items-center">{titleAction}</div>}
      </div>
      {badges && <div className="flex shrink-0 items-center gap-xl">{badges}</div>}
      {actions && <div className="ml-auto flex shrink-0 items-center gap-xl">{actions}</div>}
    </header>
  );
}
