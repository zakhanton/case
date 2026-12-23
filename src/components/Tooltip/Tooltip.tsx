import {
  cloneElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';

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
  /**
   * Render in `document.body` at a fixed position next to the trigger, so a scrolling or `overflow-hidden`
   * parent does not clip it (the collapsed `Navigation` rail). Closes when anything scrolls. Default `false`.
   */
  portal?: boolean;
}

/** Where the tooltip sits around the trigger, and the order of box and pointer in it. */
const sides: Record<TooltipPlacement, { position: string; layout: string }> = {
  top: { position: 'bottom-full left-1/2 -translate-x-1/2 pb-xs', layout: 'flex-col' },
  bottom: { position: 'top-full left-1/2 -translate-x-1/2 pt-xs', layout: 'flex-col-reverse' },
  left: { position: 'right-full top-1/2 -translate-y-1/2 pr-xs', layout: 'flex-row' },
  right: { position: 'left-full top-1/2 -translate-y-1/2 pl-xs', layout: 'flex-row-reverse' },
};

/** `portal`: fixed box at the trigger edge point, shifted so the pointer touches that point. */
const portalSides: Record<TooltipPlacement, string> = {
  top: '-translate-x-1/2 -translate-y-full pb-xs',
  bottom: '-translate-x-1/2 pt-xs',
  left: '-translate-x-full -translate-y-1/2 pr-xs',
  right: '-translate-y-1/2 pl-xs',
};

/** Middle of the trigger edge the tooltip opens on, in viewport coordinates. */
function anchor(rect: DOMRect, placement: TooltipPlacement) {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  if (placement === 'top') return { left: cx, top: rect.top };
  if (placement === 'bottom') return { left: cx, top: rect.bottom };
  if (placement === 'left') return { left: rect.left, top: cy };
  return { left: rect.right, top: cy };
}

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

/** Body: scrolls past `height40`, with shades on the edges that have more content past them. */
function ScrollBody({ className, children }: { className: string | string[]; children: ReactNode }) {
  const { ref, shades, update } = useScrollShades();
  return (
    <div className="relative flex min-h-0 flex-col">
      <div ref={ref} onScroll={update} className={clsx('max-h-height40 overflow-y-auto px-l text-body-m', className)}>
        {children}
      </div>
      <ScrollShade edge="top" show={shades.start} className="from-primary" />
      <ScrollShade edge="bottom" show={shades.end} className="from-primary" />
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
  portal = false,
  className,
  ...rest
}: TooltipProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [point, setPoint] = useState<{ left: number; top: number }>();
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

  // A portaled tooltip is placed from the trigger's box when it opens, and closes on any scroll.
  useLayoutEffect(() => {
    if (!portal || !open || !triggerRef.current) return;
    setPoint(anchor(triggerRef.current.getBoundingClientRect(), placement));
    const onScroll = () => set(false);
    window.addEventListener('scroll', onScroll, true);
    return () => window.removeEventListener('scroll', onScroll, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [portal, open, placement]);

  // Above or below a trigger near the window's side, the box moves back inside; the pointer stays on the trigger.
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!portal || !point || !box || placement === 'left' || placement === 'right') return;
    box.style.translate = '';
    const { left, right } = box.getBoundingClientRect();
    const shift = Math.max(-left, Math.min(0, document.documentElement.clientWidth - right));
    if (shift) box.style.translate = `${shift}px`;
  }, [portal, open, point, placement, content]);

  const { position, layout } = sides[placement];
  const rich = Boolean(title || actions);
  const place = (node: ReactNode) => (portal ? createPortal(node, document.body) : node);

  return (
    <span
      ref={triggerRef}
      className="relative inline-flex"
      onPointerEnter={() => !disabled && schedule(true, delay)}
      onPointerLeave={() => schedule(false, CLOSE_DELAY)}
      onFocus={() => !disabled && schedule(true, 0)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && schedule(false, 0)}
    >
      {/* The tooltip replaces the trigger's native `title` (IconButton sets one from its label). */}
      {cloneElement(children, { title: undefined, 'aria-describedby': open ? id : undefined })}
      {open && (!portal || point) && place(
        <span
          className={clsx('flex items-center', layout, portal ? ['fixed z-50', portalSides[placement]] : ['absolute z-20', position])}
          // Computed viewport coordinates of the trigger edge, not a visual value.
          style={portal ? point : undefined}
        >
          <div
            ref={boxRef}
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
        </span>,
      )}
    </span>
  );
}
