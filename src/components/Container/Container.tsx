import { createContext, isValidElement, useContext, useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';
import { isTyping, layerIsOpen } from '../../lib/layers';
import { useSidePanelPlacement } from '../../lib/shellLayout';

export type ContainerVariant = 'popup' | 'dropdown' | 'modal' | 'drawer';
export type ContainerSize = 's' | 'm' | 'l' | 'xl';

export interface ContainerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * `popup` and `dropdown` float next to what opened them; the parent positions them.
   * `modal` is centered over a darkening backdrop. `drawer` sits over the right side of the page, with no backdrop.
   */
  variant?: ContainerVariant;
  /**
   * Width. Popup and dropdown: `s` width15, `m` width23 (default), `l` width30, `xl` width32 (a floating footer with three actions).
   * Modal: `s` width23 (small confirmation), `m` width30 (default confirmation), `l` width40 (settings).
   * Drawer: `m` width30 (default), `l` width40; it has no `s` (falls back to `m`). Modal and drawer have no `xl` (falls back to `l`).
   */
  size?: ContainerSize;
  /** Header slot, above the body: `PanelHeader` for a modal or drawer, `PopupHeader` for a popup or dropdown. */
  header?: ReactNode;
  /**
   * Footer slot. `ModalFooter` for a modal (under the body, always visible);
   * `FloatingFooter` for a popup, dropdown or drawer (over the body, only while items are selected);
   * `PopupFooter` for a popup or dropdown with one action for the whole list (under the body, always visible).
   */
  footer?: ReactNode;
  /** Body. Scrolls when the container reaches its max height. */
  children?: ReactNode;
  /** Modal and drawer only: shown while `true`. Default `true`. */
  open?: boolean;
  /** Modal and drawer only: called on Escape, and for a modal on a click on the backdrop. */
  onClose?: () => void;
  /** Modal and drawer only: render in place, without the backdrop or fixed position, for previews and docs. */
  inline?: boolean;
  /**
   * Modal only: a confirmation modal. The header title and the body are centered, the header has one line
   * and no icon buttons (actions live in the footer only), and it never shows a header stroke.
   */
  confirmation?: boolean;
  /**
   * `false`: the body neither scrolls nor gets padding; its content fills it and scrolls itself
   * (a `MessageScroller` in a `ThreadPanel`). Default `true`.
   */
  scroll?: boolean;
}

const ConfirmationContext = createContext(false);

/** `true` inside a confirmation modal (`Container` `variant="modal" confirmation`). Used by `PanelHeader` and `ModalFooter`. */
export function useConfirmation() {
  return useContext(ConfirmationContext);
}

const floating = { s: 'w-width15', m: 'w-width23', l: 'w-width30', xl: 'w-width32' };
const widths: Record<ContainerVariant, Record<ContainerSize, string>> = {
  popup: floating,
  dropdown: floating,
  modal: { s: 'w-width23', m: 'w-width30', l: 'w-width40', xl: 'w-width40' },
  drawer: { s: 'w-width30', m: 'w-width30', l: 'w-width40', xl: 'w-width40' },
};

const looks: Record<ContainerVariant, string> = {
  popup: 'max-h-height40 rounded-xl border border-line shadow-lg',
  dropdown: 'max-h-height40 rounded-xl border border-line shadow-lg',
  modal: 'max-h-height50 rounded-2xl shadow-xl',
  // Shadow added below: a drawer beside the page (an `AppShell` side panel from `xl`) has its stroke only.
  drawer: 'rounded-2xl border border-line',
};

/** Body padding: `p-l` on every side and every variant, so items keep their own padding and hover background inside it. */
const bodyPadding = 'p-l';

/**
 * The body: scrolls when the container reaches its max height. While content is hidden above or below,
 * a `height1-5` shade fades from `surface` to transparent over that edge.
 */
function ScrollBody({ className, children }: { className?: string; children: ReactNode }) {
  const { ref, shades, update } = useScrollShades();
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div ref={ref} onScroll={update} className={clsx('min-h-0 flex-1 overflow-y-auto', className)}>
        {children}
      </div>
      <ScrollShade edge="top" show={shades.start} className="from-surface" />
      <ScrollShade edge="bottom" show={shades.end} className="from-surface" />
    </div>
  );
}

/** Whether the footer is a `FloatingFooter` that is showing (it marks itself with `floating`). */
function isFloatingFooterShown(footer: ReactNode) {
  if (!isValidElement<{ count?: number }>(footer)) return false;
  return Boolean((footer.type as { floating?: boolean }).floating) && (footer.props.count ?? 0) > 0;
}

/**
 * The surface every floating piece of UI sits on: popups, dropdowns, modals and drawers.
 * Each has an optional header and footer around a body that scrolls.
 */
export function Container({
  variant = 'popup',
  size = 'm',
  header,
  footer,
  children,
  open = true,
  onClose,
  inline,
  confirmation: confirmationProp,
  scroll = true,
  className,
  ...rest
}: ContainerProps) {
  const confirmation = Boolean(confirmationProp) && variant === 'modal';
  const overlay = variant === 'modal' || variant === 'drawer';
  const beside = useSidePanelPlacement() === 'beside';
  const live = overlay && !inline && open;
  const modal = live && variant === 'modal';
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  // Escape closes; focus moves in and back to where it was on close; under a modal the page stops scrolling.
  useEffect(() => {
    if (!live) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    if (modal) document.body.style.overflow = 'hidden';
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current?.();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [live, modal]);

  // A side panel in the page closes on Escape too, after everything over it and never while people type in it.
  const closable = Boolean(inline && variant === 'drawer' && open && onClose);
  useEffect(() => {
    if (!closable) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !isTyping(e.target) && !layerIsOpen()) close.current?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closable]);

  if (overlay && !inline && !open) return null;

  // A showing floating footer covers the end of the body: leave height5 under the last item so it can scroll clear.
  const floatingFooter = isFloatingFooterShown(footer);

  const box = (
    <div
      ref={panel}
      role={overlay ? 'dialog' : undefined}
      aria-modal={modal || undefined}
      tabIndex={live ? -1 : undefined}
      {...rest}
      className={clsx(
        'flex flex-col overflow-hidden bg-surface text-on-surface outline-none',
        widths[variant][size],
        looks[variant],
        variant === 'drawer' && !beside && 'shadow-xl',
        modal && 'min-h-0 max-w-full',
        live && variant === 'drawer' && 'fixed top-xxl right-xxl bottom-xxl z-50 max-w-full',
        // The floating footer is placed against the container; a positioned container already holds it.
        !(live && variant === 'drawer') && !/\b(absolute|fixed|sticky)\b/.test(className ?? '') && 'relative',
        inline && variant === 'drawer' && 'h-full',
        className,
      )}
    >
      <ConfirmationContext.Provider value={confirmation}>
        {header && <div className="shrink-0">{header}</div>}
        {scroll ? (
          <ScrollBody className={clsx(bodyPadding, floatingFooter && 'pb-height5', confirmation && 'text-center')}>
            {children}
          </ScrollBody>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">{children}</div>
        )}
        {footer}
      </ConfirmationContext.Provider>
    </div>
  );

  if (!live) return box;
  if (!modal) return createPortal(box, document.body);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-backdrop p-xxl"
      onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      {box}
    </div>,
    document.body,
  );
}
