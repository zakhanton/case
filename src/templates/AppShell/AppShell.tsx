import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { popupIsOpen } from '../../lib/layers';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import { ShellLayoutContext, SidePanelContext, useNarrowerThan } from '../../lib/shellLayout';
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
  /**
   * A side panel at the right of the page while it is open: an `inline` `ThreadPanel`, or another `inline` drawer
   * `Container`. Full height, `xxl` from the shell's top, right and bottom edges. From `xl` (1280px shell width)
   * the page column narrows to make room, so nothing is covered, and the drawer drops its shadow (stroke only);
   * below `xl` it lies over the page, no backdrop, with its shadow and stroke.
   */
  panel?: ReactNode;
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
 *
 * An open side `panel` (threads) sits at the right, full height: beside the page column from `xl` (1280px), which
 * narrows for it, and over the page below `xl`.
 */
export function AppShell({
  navigation,
  header,
  loading,
  skeleton,
  defaultMenuOpen = false,
  panel,
  className,
  children,
  ...rest
}: AppShellProps) {
  const { ref, shades, update } = useScrollShades();
  const root = useRef<HTMLDivElement>(null);
  const drawer = useNarrowerThan(root, 'lg');
  // Under `xl` the page column has no room to give the side panel: the panel lies over the page instead.
  const panelOver = useNarrowerThan(root, 'xl');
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
    const onKey = (e: KeyboardEvent) => {
      // A popup or submenu opened from the drawer closes first.
      if (e.key === 'Escape' && !popupIsOpen() && !root.current?.querySelector('[data-slot="navigation-submenu"]')) setOpen(false);
    };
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
          {/* `isolate`: the content is one layer, under the header's dropdowns and an overlaid side panel. */}
          <div className="relative isolate mx-xxl min-h-0 flex-1">
            {/* `tabIndex`: a page opened by a control that is gone gets the focus here. */}
            <main
              ref={ref}
              tabIndex={-1}
              onScroll={update}
              aria-busy={loading || undefined}
              className="h-full overflow-auto pb-xxl outline-none"
            >
              {loading ? (skeleton ?? <AppShellSkeleton />) : children}
            </main>
            <ScrollShade edge="top" show={shades.start} className="from-surface" />
            <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
          </div>
        </div>
        {panel && (
          <div
            data-slot="app-shell-panel"
            data-over={panelOver || undefined}
            className={clsx(
              'flex justify-end *:max-w-full',
              // Closer to the edges than the page's own content, so no corner of a header button shows past its round corner.
              panelOver
                ? 'pointer-events-none absolute inset-xl z-10 *:pointer-events-auto'
                : 'shrink-0 py-xxl pr-xxl',
            )}
          >
            <SidePanelContext.Provider value={panelOver ? 'over' : 'beside'}>{panel}</SidePanelContext.Provider>
          </div>
        )}
      </div>
    </ShellLayoutContext.Provider>
  );
}
