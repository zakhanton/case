import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import clsx from 'clsx';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';
export const tooltipPlacements: TooltipPlacement[] = ['top', 'bottom', 'left', 'right'];

/** Default wait before a tooltip opens on hover, in milliseconds. */
export const TOOLTIP_DELAY = 300;
/** Wait before it closes after the pointer leaves, so the pointer can move onto the tooltip. */
const CLOSE_DELAY = 100;

export interface TooltipProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'content' | 'children'> {
  /** The element that shows the tooltip on hover and focus: usually an `IconButton`. One element. */
  children: ReactElement<{ title?: string; 'aria-describedby'?: string }>;
  /** Body: sentence-case text. Fits one line; wraps past `width30` (480px); scrolls past `height40` (640px). */
  content: ReactNode;
  /** Optional header title: `h5`, Title Case. */
  title?: ReactNode;
  /** Optional footer: size `s` `primary` `Button`s, right aligned ("Got It", "Learn More"). */
  actions?: ReactNode;
  /** Side of the trigger the tooltip opens on; the pointer faces the trigger. Default `top`. */
  placement?: TooltipPlacement;
  /** Controlled: shows the tooltip without hover, to highlight something new or important. */
  open?: boolean;
  /** Uncontrolled initial state. */
  defaultOpen?: boolean;
  /** Called when hover, focus, Escape or a footer button wants to change the state. */
  onOpenChange?: (open: boolean) => void;
  /** Milliseconds of hover before it opens. Default 300. Focus opens it at once. */
  delay?: number;
  /** Turns the tooltip off; the trigger stays as it is. */
  disabled?: boolean;
}

/** Where the tooltip sits around the trigger, and the order of box and pointer in it. */
const sides: Record<TooltipPlacement, { position: string; layout: string }> = {
  top: { position: 'bottom-full left-1/2 -translate-x-1/2 pb-xs', layout: 'flex-col' },
  bottom: { position: 'top-full left-1/2 -translate-x-1/2 pt-xs', layout: 'flex-col-reverse' },
  left: { position: 'right-full top-1/2 -translate-y-1/2 pr-xs', layout: 'flex-row' },
  right: { position: 'left-full top-1/2 -translate-y-1/2 pl-xs', layout: 'flex-row-reverse' },
};

/**
 * Smooth pointer: a bell curve with a rounded tip that flows out of the box edge, so the two read as one shape.
 * SVG user units, not CSS sizes: the svg scales to its box (24 × 10px across the edge).
 */
const pointers: Record<TooltipPlacement, { viewBox: string; d: string; className: string }> = {
  top: { viewBox: '0 0 24 10', d: 'M0 0C6 0 9 10 12 10S18 0 24 0Z', className: 'h-2.5 w-6 -mt-px' },
  bottom: { viewBox: '0 0 24 10', d: 'M0 10C6 10 9 0 12 0S18 10 24 10Z', className: 'h-2.5 w-6 -mb-px' },
  left: { viewBox: '0 0 10 24', d: 'M0 0C0 6 10 9 10 12S0 18 0 24Z', className: 'h-6 w-2.5 -ml-px' },
  right: { viewBox: '0 0 10 24', d: 'M10 0C10 6 0 9 0 12S10 18 10 24Z', className: 'h-6 w-2.5 -mr-px' },
};

function Pointer({ placement }: { placement: TooltipPlacement }) {
  const { viewBox, d, className } = pointers[placement];
  return (
    <svg viewBox={viewBox} className={clsx('shrink-0 fill-primary', className)} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Which edges of a scrolling box have content hidden past them. */
function useScrollShades<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shades, setShades] = useState({ top: false, bottom: false });
  const update = () => {
    const el = ref.current;
    if (!el) return;
    const top = el.scrollTop > 0;
    const bottom = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
    setShades((s) => (s.top === top && s.bottom === bottom ? s : { top, bottom }));
  };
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

/** Shade over one edge of the body: `primary` fading to transparent, `height1-5` (24px) tall. */
function Shade({ edge, show }: { edge: 'top' | 'bottom'; show: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={clsx(
        'pointer-events-none absolute inset-x-0 h-height1-5 from-primary to-transparent transition-opacity',
        edge === 'top' ? 'top-0 bg-linear-to-b' : 'bottom-0 bg-linear-to-t',
        show ? 'opacity-100' : 'opacity-0',
      )}
    />
  );
}

/** Body: scrolls past `height40`, with shades on the edges that have more content past them. */
function ScrollBody({ className, children }: { className: string | string[]; children: ReactNode }) {
  const { ref, shades, update } = useScrollShades<HTMLDivElement>();
  return (
    <div className="relative flex min-h-0 flex-col">
      <div ref={ref} onScroll={update} className={clsx('max-h-height40 overflow-y-auto px-l text-body-m', className)}>
        {children}
      </div>
      <Shade edge="top" show={shades.top} />
      <Shade edge="bottom" show={shades.bottom} />
    </div>
  );
}

/**
 * Contrasting `primary` bubble with a smooth pointer: a body, and optionally a header title and footer buttons.
 * Opens on hover and focus of its trigger, or by itself through `open` to highlight something new or important.
 */
export function Tooltip({
  children,
  content,
  title,
  actions,
  placement = 'top',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  delay = TOOLTIP_DELAY,
  disabled,
  className,
  ...rest
}: TooltipProps) {
  const [openState, setOpenState] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = !disabled && (controlled ? openProp : openState);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();

  const set = (next: boolean) => {
    if (!controlled) setOpenState(next);
    onOpenChange?.(next);
  };
  const schedule = (next: boolean, wait: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => set(next), wait);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape closes an open tooltip.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && set(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  const { position, layout } = sides[placement];
  const rich = Boolean(title || actions);

  return (
    <span
      className="relative inline-flex"
      onPointerEnter={() => !disabled && schedule(true, delay)}
      onPointerLeave={() => schedule(false, CLOSE_DELAY)}
      onFocus={() => !disabled && schedule(true, 0)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && schedule(false, 0)}
    >
      {/* The tooltip replaces the trigger's native `title` (IconButton sets one from its label). */}
      {cloneElement(children, { title: undefined, 'aria-describedby': open ? id : undefined })}
      {open && (
        <span className={clsx('absolute z-20 flex items-center', position, layout)}>
          <div
            id={id}
            role="tooltip"
            {...rest}
            className={clsx(
              'flex w-max max-w-width30 flex-col rounded-lg bg-primary text-left text-on-primary shadow-lg',
              className,
            )}
          >
            {title && <div className="px-l pt-l text-h5">{title}</div>}
            <ScrollBody className={rich ? [title ? 'pt-s' : 'pt-l', actions ? 'pb-s' : 'pb-l'] : 'py-m'}>
              {content}
            </ScrollBody>
            {actions && (
              <div className="flex justify-end gap-l px-l pt-s pb-l" onClick={() => set(false)}>
                {actions}
              </div>
            )}
          </div>
          <Pointer placement={placement} />
        </span>
      )}
    </span>
  );
}
