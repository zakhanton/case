import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** The main menu: a `Navigation`, full height on the left. */
  navigation: ReactNode;
  /** The top of the page: a `PageHeader`. Never scrolls. */
  header?: ReactNode;
  /** The page content. Scrolls inside the content area. */
  children?: ReactNode;
}

/**
 * Page template of the portal: the main `Navigation` on the left, then a column with the `PageHeader` on top
 * and the content area below it. The content area is masked (clipped) `xxl` from the left and right edges,
 * the same inset as the page header's `px-xxl`, so content lines up with the header title and never runs
 * past it. Only the content area scrolls, with scroll shades at the edges that have hidden content.
 */
export function AppShell({ navigation, header, className, children, ...rest }: AppShellProps) {
  const { ref, shades, update } = useScrollShades();
  return (
    <div {...rest} data-slot="app-shell" className={clsx('flex h-full w-full overflow-hidden bg-surface', className)}>
      {navigation}
      <div className="flex min-w-0 flex-1 flex-col">
        {header}
        <div className="relative mx-xxl min-h-0 flex-1">
          <main ref={ref} onScroll={update} className="h-full overflow-auto pb-xxl">
            {children}
          </main>
          <ScrollShade edge="top" show={shades.start} className="from-surface" />
          <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
        </div>
      </div>
    </div>
  );
}
