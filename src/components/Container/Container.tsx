import { useEffect, useRef, type HTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';

export type ContainerVariant = 'popup' | 'dropdown' | 'modal' | 'drawer';
export type ContainerSize = 's' | 'm' | 'l';

export interface ContainerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * `popup` and `dropdown` float next to what opened them; the parent positions them.
   * `modal` is centered over a darkening backdrop. `drawer` slides over the right side of the page.
   */
  variant?: ContainerVariant;
  /**
   * Width. Popup and dropdown: `s` width15, `m` width23 (default), `l` width30.
   * Modal and drawer: `s` width23 (small confirmation), `m` width30 (default confirmation), `l` width40 (settings).
   */
  size?: ContainerSize;
  /** Header slot, above the body. Placeholder until the header components are specified. */
  header?: ReactNode;
  /** Footer slot, under the body. Placeholder until the footer components are specified. */
  footer?: ReactNode;
  /** Body. Scrolls when the container reaches its max height. */
  children?: ReactNode;
  /** Modal and drawer only: shown while `true`. Default `true`. */
  open?: boolean;
  /** Modal and drawer only: called on Escape and on a click on the backdrop. */
  onClose?: () => void;
  /** Modal and drawer only: render in place, without the backdrop, for previews and docs. */
  inline?: boolean;
}

const widths: Record<'floating' | 'overlay', Record<ContainerSize, string>> = {
  floating: { s: 'w-width15', m: 'w-width23', l: 'w-width30' },
  overlay: { s: 'w-width23', m: 'w-width30', l: 'w-width40' },
};

const looks: Record<ContainerVariant, string> = {
  popup: 'max-h-height40 rounded-xl border border-line shadow-lg',
  dropdown: 'max-h-height40 rounded-xl border border-line shadow-lg',
  modal: 'max-h-height50 rounded-2xl shadow-xl',
  drawer: 'rounded-2xl shadow-xl',
};

const bodyPadding: Record<ContainerVariant, string> = {
  popup: 'py-s',
  dropdown: 'py-s',
  modal: 'p-xxl',
  drawer: 'p-xxl',
};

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
  className,
  ...rest
}: ContainerProps) {
  const overlay = variant === 'modal' || variant === 'drawer';
  const live = overlay && !inline && open;
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  // Escape closes; focus moves into the modal and back to where it was on close; the page under it stops scrolling.
  useEffect(() => {
    if (!live) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close.current?.();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [live]);

  if (overlay && !inline && !open) return null;

  const box = (
    <div
      ref={panel}
      role={overlay ? 'dialog' : undefined}
      aria-modal={live || undefined}
      tabIndex={live ? -1 : undefined}
      {...rest}
      className={clsx(
        'flex flex-col overflow-hidden bg-surface text-on-surface outline-none',
        widths[overlay ? 'overlay' : 'floating'][size],
        looks[variant],
        live && variant === 'modal' && 'min-h-0 max-w-full',
        live && variant === 'drawer' && 'absolute top-xxl right-xxl bottom-xxl max-w-full',
        inline && variant === 'drawer' && 'h-full',
        className,
      )}
    >
      {header && <div className="shrink-0">{header}</div>}
      <div className={clsx('min-h-0 flex-1 overflow-y-auto', bodyPadding[variant])}>{children}</div>
      {footer && <div className="shrink-0">{footer}</div>}
    </div>
  );

  if (!live) return box;

  return createPortal(
    <div
      className={clsx(
        'fixed inset-0 z-50 bg-backdrop',
        variant === 'modal' && 'flex flex-col items-center justify-center p-xxl',
      )}
      onPointerDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      {box}
    </div>,
    document.body,
  );
}
