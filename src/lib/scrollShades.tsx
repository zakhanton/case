import { useCallback, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';

export type ScrollAxis = 'x' | 'y';
export type ScrollEdge = 'top' | 'bottom' | 'left' | 'right';

/**
 * Which ends of a scrolling box have content hidden past them: `start` (top or left) and `end` (bottom or right).
 * Put `ref` and `onScroll={update}` on the scroller. Updates on scroll and when the box or its children resize.
 */
export function useScrollShades<T extends HTMLElement = HTMLDivElement>(axis: ScrollAxis = 'y') {
  const ref = useRef<T>(null);
  const [shades, setShades] = useState({ start: false, end: false });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const pos = axis === 'x' ? el.scrollLeft : el.scrollTop;
    const size = axis === 'x' ? el.clientWidth : el.clientHeight;
    const total = axis === 'x' ? el.scrollWidth : el.scrollHeight;
    const start = pos > 1;
    const end = pos + size < total - 1;
    setShades((s) => (s.start === start && s.end === end ? s : { start, end }));
  }, [axis]);
  // Runs after every render: content can change without the scroller itself resizing.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    Array.from(el.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  });
  return { ref, shades, update };
}

const edges: Record<ScrollEdge, string> = {
  top: 'inset-x-0 top-0 h-height1-5 bg-linear-to-b',
  bottom: 'inset-x-0 bottom-0 h-height1-5 bg-linear-to-t',
  left: 'inset-y-0 left-0 w-height1-5 bg-linear-to-r',
  right: 'inset-y-0 right-0 w-height1-5 bg-linear-to-l',
};

/**
 * Shade over one edge of a scrolling box: `height1-5` (24px) deep, the box's background fading to transparent,
 * shown only while content is hidden past that edge. Place it in a `relative` wrapper next to the scroller and
 * give it the background color as `from-*` in `className` (e.g. `from-surface`).
 */
export function ScrollShade({ edge, show, className }: { edge: ScrollEdge; show: boolean; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'pointer-events-none absolute z-10 to-transparent transition-opacity',
        edges[edge],
        show ? 'opacity-100' : 'opacity-0',
        className,
      )}
    />
  );
}
