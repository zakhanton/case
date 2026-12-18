import { createContext, useContext, useLayoutEffect, useState, type RefObject } from 'react';

/**
 * Layout of the page around a component, set by the `AppShell` template:
 * `drawer` is true when the shell is narrower than the `lg` breakpoint (1024px), so the main menu leaves the page
 * and opens as a drawer from a menu button in the page header. `menuOpen` is the drawer's state.
 * Outside an `AppShell` every value stays at its default: the desktop layout.
 */
export interface ShellLayout {
  drawer: boolean;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

export const ShellLayoutContext = createContext<ShellLayout>({ drawer: false, menuOpen: false, setMenuOpen: () => {} });

/** The layout of the closest `AppShell`. */
export const useShellLayout = () => useContext(ShellLayoutContext);

/**
 * Where an `AppShell` side panel sits: `beside` the page (the page narrows for it, from `xl`) or `over` it (below
 * `xl`). `null` outside a side panel. A drawer `Container` reads it: beside the page it drops its shadow.
 */
export type SidePanelPlacement = 'beside' | 'over';
export const SidePanelContext = createContext<SidePanelPlacement | null>(null);
export const useSidePanelPlacement = () => useContext(SidePanelContext);

export type Breakpoint = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

/** A breakpoint token (`--breakpoint-lg`, written to :root by `@theme static` in tokens.css) in px. */
export function breakpointPx(name: Breakpoint) {
  const root = document.documentElement;
  const style = getComputedStyle(root);
  const value = style.getPropertyValue(`--breakpoint-${name}`).trim();
  const rem = parseFloat(style.fontSize);
  return value.endsWith('rem') ? parseFloat(value) * rem : parseFloat(value);
}

/**
 * True while the element is narrower than the breakpoint. Measures the element, not the screen, so a template
 * previewed in a narrow frame behaves as it does on a narrow screen. Measured before paint: no desktop flash.
 */
export function useNarrowerThan(ref: RefObject<HTMLElement | null>, breakpoint: Breakpoint) {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const limit = breakpointPx(breakpoint);
      setNarrow(Number.isFinite(limit) && el.getBoundingClientRect().width < limit);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, breakpoint]);
  return narrow;
}
