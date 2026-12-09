import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { IconButton } from '../Button';
import { Container } from '../Container';

export interface FloatingFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of selected items. The footer renders only while it is above 0. */
  count: number;
  /** Text of the count badge. Default: "{count} selected". */
  countLabel?: string;
  /** Up to 3 size `m` `primary` `Button`s in the middle (`success` or `danger` only when asked for). */
  actions?: ReactNode;
  /**
   * More actions: when set, a "More" icon button after the actions opens a popup with this content
   * above it. Use it instead of a 4th button.
   */
  more?: ReactNode;
  /** Accessible name and tooltip of the "More" button. Default "More actions". */
  moreLabel?: string;
  /** Called by the close button: cancels the selection. */
  onClose?: () => void;
  /** Accessible name and tooltip of the close button. Default "Cancel selection". */
  closeLabel?: string;
}

function Divider() {
  return <div role="separator" aria-orientation="vertical" className="h-height1-5 w-px shrink-0 bg-line-inverse" />;
}

function More({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Outside click and Escape close the popup.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <IconButton
        icon="meatballs-menu"
        label={label}
        variant="primary"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      />
      {open && (
        <div className="absolute right-0 bottom-full mb-l">
          <Container size="s" onClick={() => setOpen(false)}>
            {children}
          </Container>
        </div>
      )}
    </div>
  );
}

/**
 * Footer for pages, popups, dropdowns and drawers. Appears over the body, `xxl` from its bottom edge,
 * only while items are selected: count badge, actions, close button. As wide as its content, never wider
 * than the parent minus `xxl` on each side. Its parent (the `Container`, or the page body) must be `relative`.
 */
export function FloatingFooter({
  count,
  countLabel,
  actions,
  more,
  moreLabel = 'More actions',
  onClose,
  closeLabel = 'Cancel selection',
  className,
  ...rest
}: FloatingFooterProps) {
  if (count < 1) return null;
  return (
    <div className="pointer-events-none absolute inset-x-xxl bottom-xxl z-10 flex justify-center">
      <div
        role="toolbar"
        aria-label="Selection"
        {...rest}
        className={clsx(
          'pointer-events-auto flex h-height3 max-w-full items-center gap-xl rounded-full bg-primary pr-l pl-xl text-on-primary shadow-lg',
          className,
        )}
      >
        <Badge variant="outline" size="xs" label={countLabel ?? `${count} selected`} interactive={false} />
        <Divider />
        <div className="flex min-w-0 items-center gap-l">
          {actions}
          {more && <More label={moreLabel}>{more}</More>}
        </div>
        <Divider />
        <IconButton icon="close-round" label={closeLabel} variant="primary" onClick={onClose} />
      </div>
    </div>
  );
}

/** Marks the footer as floating, so `Container` adds height5 under the body while it shows. */
FloatingFooter.floating = true;
