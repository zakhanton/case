import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import { Skeleton, SkeletonText } from '../../components/Skeleton';
import { Widget } from '../../components/Widget';

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** The main menu: a `Navigation`, full height on the left. */
  navigation: ReactNode;
  /** The top of the page: a `PageHeader`. Never scrolls. */
  header?: ReactNode;
  /** The page content. Scrolls inside the content area. */
  children?: ReactNode;
  /** Content is loading: shows `skeleton` in the content area instead of `children` and sets `aria-busy`. */
  loading?: boolean;
  /** Placeholder shown while `loading`, shaped like the page's content. Default `AppShellSkeleton` (a dashboard). */
  skeleton?: ReactNode;
}

/**
 * Default loading content: three KPI cards and two chart widgets, as `Skeleton`s inside real `Widget` frames.
 * Pages with another layout pass their own skeleton.
 */
export function AppShellSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-xxl">
      {[0, 1, 2].map((i) => (
        <Widget key={i} className="gap-l p-xxl">
          <SkeletonText className="w-1/2" />
          <SkeletonText textStyle="h2" className="w-2/3" />
          <SkeletonText textStyle="body-s" className="w-1/3" />
        </Widget>
      ))}
      {['col-span-2', ''].map((span, i) => (
        <Widget key={i} className={span}>
          <div className="flex h-height3 items-center px-xxl">
            <SkeletonText textStyle="h5" className="w-1/3" />
          </div>
          <div className="px-xxl pb-xxl">
            <Skeleton className="h-64 w-full" />
          </div>
        </Widget>
      ))}
    </div>
  );
}

/**
 * Page template of the portal: the main `Navigation` on the left, then a column with the `PageHeader` on top
 * and the content area below it. The content area is masked (clipped) `xxl` from the left and right edges,
 * the same inset as the page header's `px-xxl`, so content lines up with the header title and never runs
 * past it. Only the content area scrolls, with scroll shades at the edges that have hidden content.
 */
export function AppShell({ navigation, header, loading, skeleton, className, children, ...rest }: AppShellProps) {
  const { ref, shades, update } = useScrollShades();
  return (
    <div {...rest} data-slot="app-shell" className={clsx('flex h-full w-full overflow-hidden bg-surface', className)}>
      {navigation}
      <div className="flex min-w-0 flex-1 flex-col">
        {header}
        <div className="relative mx-xxl min-h-0 flex-1">
          <main ref={ref} onScroll={update} aria-busy={loading || undefined} className="h-full overflow-auto pb-xxl">
            {loading ? (skeleton ?? <AppShellSkeleton />) : children}
          </main>
          <ScrollShade edge="top" show={shades.start} className="from-surface" />
          <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
        </div>
      </div>
    </div>
  );
}
