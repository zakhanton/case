import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import { ShellLayoutContext, useNarrowerThan } from '../../lib/shellLayout';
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
  /** Drawer mode (under `lg`) only: start with the menu drawer open. For previews. */
  defaultMenuOpen?: boolean;
}

/**
 * Default loading content: three KPI cards and two chart widgets, as `Skeleton`s inside real `Widget` frames.
 * Pages with another layout pass their own skeleton.
 */
export function AppShellSkeleton() {
  return (
    <div className="@container">
    <div className="grid grid-cols-1 gap-xxl cq-md:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <Widget key={i} className="gap-l p-xxl">
          <SkeletonText className="w-1/2" />
          <SkeletonText textStyle="h2" className="w-2/3" />
          <SkeletonText textStyle="body-s" className="w-1/3" />
        </Widget>
      ))}
      {['cq-md:col-span-2', ''].map((span, i) => (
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
    </div>
  );
}

/**
 * Page template of the portal: the main `Navigation` on the left, then a column with the `PageHeader` on top
 * and the content area below it. The content area is masked (clipped) `xxl` from the left and right edges,
 * the same inset as the page header's `px-xxl`, so content lines up with the header title and never runs
 * past it. Only the content area scrolls, with scroll shades at the edges that have hidden content.
 *
 * Narrower than `lg` (1024px: phones, tablets in portrait) the menu leaves the page: the page header shows a menu
 * button in place of the logo, and the menu opens over the page as a drawer, with a backdrop. The width is the
 * shell's own, so the same happens in a narrow preview frame.
 */
export function AppShell({
  navigation,
  header,
  loading,
  skeleton,
  defaultMenuOpen = false,
  className,
  children,
  ...rest
}: AppShellProps) {
  const { ref, shades, update } = useScrollShades();
  const root = useRef<HTMLDivElement>(null);
  const drawer = useNarrowerThan(root, 'lg');
  const [open, setOpen] = useState(defaultMenuOpen);
  const menuOpen = drawer && open;
  const opener = useRef<HTMLElement | null>(null);

  // Opened by the user: focus goes to the drawer's close button.
  const setMenuOpen = (next: boolean) => {
    setOpen(next);
    if (next) {
      requestAnimationFrame(() =>
        root.current?.querySelector<HTMLElement>('[data-slot="navigation-close"]')?.focus(),
      );
    }
  };

  // Back on a wide layout, the drawer is gone: start closed next time.
  const wasDrawer = useRef(false);
  useEffect(() => {
    if (wasDrawer.current && !drawer) setOpen(false);
    wasDrawer.current = drawer;
  }, [drawer]);

  // Escape closes the drawer; focus goes back to the control that opened it.
  useEffect(() => {
    if (!menuOpen) return;
    opener.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      opener.current?.focus?.();
    };
  }, [menuOpen]);

  return (
    <ShellLayoutContext.Provider value={{ drawer, menuOpen, setMenuOpen }}>
      <div
        ref={root}
        {...rest}
        data-slot="app-shell"
        data-drawer={drawer || undefined}
        className={clsx('relative flex h-full w-full overflow-hidden bg-surface', className)}
      >
        {navigation}
        {menuOpen && (
          <div aria-hidden data-slot="app-shell-backdrop" className="absolute inset-0 z-30 bg-backdrop" onClick={() => setOpen(false)} />
        )}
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
    </ShellLayoutContext.Provider>
  );
}
