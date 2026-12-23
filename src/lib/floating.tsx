import { useEffect, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';

export interface FloatingPopupProps {
  /** The element the popup opens under: the button or badge, or a wrapper around it. */
  anchor: RefObject<HTMLElement | null>;
  /** The anchor edge the popup lines up with: `start` (default) or `end`. */
  align?: 'start' | 'end';
  /**
   * Called on a pointer down outside the anchor and the popup (`'outside'`), and on Escape (`'escape'`; return focus
   * to the control that opened the popup).
   */
  onDismiss: (reason: 'outside' | 'escape') => void;
  /** Ref to the popup's wrapper, e.g. to move focus into it when it opens. */
  popupRef?: RefObject<HTMLDivElement | null>;
  /** Never narrower than the anchor: the options of a `SelectInput`. */
  matchWidth?: boolean;
  /** Open above the anchor when the popup doesn't fit under it and there is more room above. */
  flip?: boolean;
  /** The popup: a `popup` or `dropdown` `Container` with `max-w-full`, so it can narrow to the area it opens in. */
  children: ReactNode;
}

/** Lowest the popup gets, in px, when its anchor is near the bottom of the window; then it runs past the edge. */
const MIN_HEIGHT = 240;

/**
 * A popup or dropdown opened from a control: rendered in `document.body` (frames that clip their content, such as a
 * widget, never cut it off), fixed `s` under the anchor at its `align` edge, and kept inside the app: the `AppShell`
 * it opens from, or the viewport. Where it would leave that area at the `align` edge it lines up with the other edge;
 * where the area is narrower than the popup, the popup takes the area's width (its `Container` carries `max-w-full`).
 * On a short screen it ends `s` above the window's bottom edge and its body scrolls, so its footer stays in view.
 * With `flip` it opens above an anchor near the bottom of the window instead.
 * It follows the anchor when anything scrolls, the window resizes or the anchor changes size. Render it only while
 * the popup is open.
 */
export function FloatingPopup({
  anchor,
  align = 'start',
  onDismiss,
  popupRef,
  matchWidth = false,
  flip = false,
  children,
}: FloatingPopupProps) {
  const own = useRef<HTMLDivElement>(null);
  const popup = popupRef ?? own;
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node;
      // A tooltip opened from the popup renders outside it, but belongs to it.
      const inTooltip = target instanceof Element && target.closest('[role="tooltip"]');
      if (!anchor.current?.contains(target) && !popup.current?.contains(target) && !inTooltip) dismiss.current('outside');
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && dismiss.current('escape');
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [anchor, popup]);

  // Positions are measured, so they are set on the element directly, before the first paint.
  useLayoutEffect(() => {
    // Decided once, while nothing in the popup has scrolled yet, so it never jumps to the other side.
    let above: boolean | undefined;
    const place = () => {
      const el = popup.current;
      const from = anchor.current;
      if (!el || !from) return;
      const box = from.getBoundingClientRect();
      const shell = from.closest<HTMLElement>('[data-slot="app-shell"]')?.getBoundingClientRect();
      const lo = Math.max(shell?.left ?? 0, 0);
      const hi = Math.min(shell?.right ?? window.innerWidth, window.innerWidth);
      // Measure the popup's own width at the left edge, without the previous cap.
      el.style.left = '0px';
      el.style.maxWidth = '';
      el.style.minWidth = matchWidth ? `${box.width}px` : '';
      const width = Math.min(el.offsetWidth, hi - lo);
      el.style.maxWidth = `${hi - lo}px`;
      let left = align === 'end' ? box.right - width : box.left;
      if (left + width > hi) left = box.right - width;
      if (left < lo) left = box.left;
      el.style.left = `${Math.max(lo, Math.min(left, hi - width))}px`;
      const below = window.innerHeight - box.bottom;
      above ??= flip && el.offsetHeight > below && box.top > below;
      el.style.top = above ? 'auto' : `${box.bottom}px`;
      el.style.bottom = above ? `${window.innerHeight - box.top}px` : 'auto';
      el.style.maxHeight = `${Math.max(above ? box.top : below, MIN_HEIGHT)}px`;
      el.style.visibility = '';
    };
    // The anchor can change size while the popup is open (a badge showing the new selection).
    const observer = new ResizeObserver(place);
    const start = () => {
      place();
      if (anchor.current) observer.observe(anchor.current);
    };
    // A popup that is open from the start mounts before its anchor's ref is set: place it on the next frame,
    // hidden until then.
    let frame = 0;
    if (anchor.current) start();
    else {
      if (popup.current) popup.current.style.visibility = 'hidden';
      frame = requestAnimationFrame(start);
    }
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [anchor, popup, align, matchWidth, flip]);

  return createPortal(
    <div ref={popup} data-slot="floating-popup" className="fixed z-50 flex flex-col py-s">
      {children}
    </div>,
    document.body,
  );
}
