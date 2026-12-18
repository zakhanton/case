import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';
import { NavigationMenuButton } from '../Navigation';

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

/**
 * The top of a page: back button, title, badges and actions, in one `height4` row.
 *
 * Narrow (the header under `sm`, 640px, wide: phones) it stacks: the first `height4` row holds the menu button,
 * back button and title, with the `backTitle` as a Body S line above the title; badges and actions move to a
 * second row under it (badges left, actions right) that wraps if needed. In an `AppShell` in drawer mode (under
 * `lg`) the menu button (`NavigationMenuButton`) comes first, in place of the logo.
 */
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
    // `relative z-10`: dropdowns opened from the header (a status badge, the title control) lie over the content.
    <header {...rest} className={clsx('@container relative z-10 shrink-0 bg-surface', className)}>
      <div className="flex flex-col px-xxl cq-sm:h-height4 cq-sm:flex-row cq-sm:items-center cq-sm:gap-xxl">
        <div className="flex h-height4 min-w-0 shrink-0 items-center gap-l cq-sm:h-auto cq-sm:shrink cq-sm:gap-xxl">
          <NavigationMenuButton />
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
            <h1 className="flex min-w-0 flex-col text-h3 cq-sm:flex-row cq-sm:items-center cq-sm:gap-l">
              {backTitle && (
                <span className="truncate text-body-s text-on-surface-disabled cq-sm:shrink-0 cq-sm:text-h3">{backTitle}</span>
              )}
              <span className="truncate text-on-surface">{title}</span>
            </h1>
            {/* Stacked, it sits next to the title line (the lower one), not between the two lines. */}
            {titleAction && <div className="flex shrink-0 items-center self-end mb-xs cq-sm:mb-0 cq-sm:self-center">{titleAction}</div>}
          </div>
        </div>
        {(badges || actions) && (
          <div className="flex flex-wrap items-center gap-l pb-xl cq-sm:contents">
            {badges && <div className="flex shrink-0 flex-wrap items-center gap-l cq-sm:flex-nowrap cq-sm:gap-xl">{badges}</div>}
            {actions && <div className="ml-auto flex shrink-0 items-center gap-l cq-sm:gap-xl">{actions}</div>}
          </div>
        )}
      </div>
    </header>
  );
}
