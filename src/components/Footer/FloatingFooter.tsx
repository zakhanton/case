import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { Button, IconButton } from '../Button';
import { Container } from '../Container';
import { Icon, type IconName } from '../Icon';
import { Item, ItemContent, ItemGroup, ItemMedia, ItemTitle } from '../Item';

/** One action of a floating footer: a button while it fits, an item in the More popup when it doesn't. */
export interface FloatingFooterAction {
  /** Button text, Title Case ("Export", "Exclude Globally"). */
  label: string;
  /** Text of its item in the More popup, sentence case ("Exclude globally"). Default: `label`. */
  itemLabel?: string;
  /** Leading icon of the button and of its item. */
  icon?: IconName;
  /** `primary` (default); `success` or `danger` only when asked for. */
  variant?: 'primary' | 'success' | 'danger';
  onClick?: () => void;
  disabled?: boolean;
}

export interface FloatingFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of selected items. The footer renders only while it is above 0. */
  count: number;
  /** Text of the count badge. Default: "{count} selected". */
  countLabel?: string;
  /**
   * The actions, usually up to 3 (more only where specified, e.g. the raw data footer's 4). Size `m` buttons while
   * the footer fits on one line; when it doesn't (a narrower page, a phone), the last ones move one by one into the
   * More popup. The footer never takes two lines.
   */
  actions?: FloatingFooterAction[];
  /** Actions that always live in the More popup (after any collapsed actions): an `ItemGroup` of button `Item`s. */
  more?: ReactNode;
  /** Accessible name and tooltip of the "More" button. Default "More Actions". */
  moreLabel?: string;
  /** Called by the close button: cancels the selection. */
  onClose?: () => void;
  /** Accessible name and tooltip of the close button. Default "Cancel Selection". */
  closeLabel?: string;
  /** Turns the close button off while there is nothing to cancel. Default `false`. */
  closeDisabled?: boolean;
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

/** The More popup's items for actions that don't fit as buttons. */
function CollapsedItems({ actions }: { actions: FloatingFooterAction[] }) {
  return (
    <ItemGroup>
      {actions.map((a) => (
        <Item key={a.label} as="button" disabled={a.disabled} onClick={a.onClick}>
          {a.icon && (
            <ItemMedia>
              <Icon name={a.icon} />
            </ItemMedia>
          )}
          <ItemContent>
            <ItemTitle>{a.itemLabel ?? a.label}</ItemTitle>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}

/** Turned-off `primary` buttons keep the footer's background: the usual light fill would stand out the most on it. */
const quietDisabled = 'disabled:bg-primary! disabled:text-on-primary-muted!';

function ActionButton({ action }: { action: FloatingFooterAction }) {
  return (
    <Button
      variant={action.variant ?? 'primary'}
      leadingIcon={action.icon}
      disabled={action.disabled}
      onClick={action.onClick}
      className={(action.variant ?? 'primary') === 'primary' ? quietDisabled : undefined}
    >
      {action.label}
    </Button>
  );
}

/**
 * How many actions fit as buttons. A hidden copy of the pill with every action and the More button gives each
 * button's width; on every resize the footer keeps as many buttons as fit in its space, from the first.
 */
function useCollapse(actions: FloatingFooterAction[], hasMore: boolean, shown: boolean) {
  const space = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const count = actions.length;
  const [visible, setVisible] = useState(count);
  // Button texts and icons: a change (Exclude Globally → Include Globally) changes the widths.
  const key = actions.map((a) => `${a.icon ?? ''} ${a.label}`).join('\n');
  useLayoutEffect(() => {
    const wrap = space.current;
    const copy = probe.current;
    if (!shown || !wrap || !copy) return;
    const update = () => {
      const group = copy.querySelector<HTMLElement>('[data-slot="footer-actions"]');
      if (!group) return;
      const gap = parseFloat(getComputedStyle(group).columnGap) || 0;
      const buttons = [...group.children].slice(0, count).map((b) => b.getBoundingClientRect().width + gap);
      const more = (group.children[count] as HTMLElement).getBoundingClientRect().width;
      const full = copy.scrollWidth;
      const room = wrap.clientWidth;
      let next = count;
      // Without the More button when nothing else needs it and every button fits.
      if (hasMore || full - more - gap > room) {
        let width = full;
        while (next > 0 && width > room) width -= buttons[--next];
      }
      setVisible(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [shown, count, hasMore, key]);
  return { space, probe, visible };
}

/**
 * Footer for pages, popups, dropdowns and drawers. Appears over the body, `xxl` from its bottom edge,
 * only while items are selected: count badge, actions, close button. As wide as its content, never wider
 * than the parent minus `xxl` on each side. Its parent (the `Container`, or the page body) must be `relative`.
 *
 * Always one line: when the actions don't all fit as buttons (a narrower page, a phone), the last ones move one by
 * one into the More popup.
 */
export function FloatingFooter({
  count,
  countLabel,
  actions = [],
  more,
  moreLabel = 'More Actions',
  onClose,
  closeLabel = 'Cancel Selection',
  closeDisabled = false,
  className,
  ...rest
}: FloatingFooterProps) {
  const { space, probe, visible } = useCollapse(actions, !!more, count > 0);
  if (count < 1) return null;

  const badge = <Badge variant="outline" size="xs" label={countLabel ?? `${count} selected`} interactive={false} />;
  const collapsed = actions.slice(visible);
  const moreContent =
    collapsed.length || more ? (
      <>
        {collapsed.length > 0 && <CollapsedItems actions={collapsed} />}
        {more}
      </>
    ) : null;

  return (
    <div ref={space} className="pointer-events-none absolute inset-x-xxl bottom-xxl z-10 flex justify-center">
      {actions.length > 0 && (
        // Hidden copy with every action and the More button, measured to decide how many buttons fit. The empty
        // clipping box keeps it from widening any scrolling area around the footer.
        <div aria-hidden inert className="invisible absolute size-0 overflow-hidden">
          <div ref={probe} className="flex h-height3 w-max items-center gap-xl rounded-full pr-l pl-xl">
            {badge}
            <Divider />
            <div data-slot="footer-actions" className="flex items-center gap-l">
              {actions.map((a) => (
                <ActionButton key={a.label} action={a} />
              ))}
              <IconButton icon="meatballs-menu" label={moreLabel} variant="primary" />
            </div>
            <Divider />
            <IconButton icon="close-round" label={closeLabel} variant="primary" />
          </div>
        </div>
      )}
      <div
        role="toolbar"
        aria-label="Selection"
        {...rest}
        className={clsx(
          'pointer-events-auto flex h-height3 max-w-full items-center gap-xl rounded-full bg-primary pr-l pl-xl text-on-primary shadow-lg',
          className,
        )}
      >
        {badge}
        <Divider />
        <div className="flex min-w-0 items-center gap-l">
          {actions.slice(0, visible).map((a) => (
            <ActionButton key={a.label} action={a} />
          ))}
          {moreContent && <More label={moreLabel}>{moreContent}</More>}
        </div>
        <Divider />
        <IconButton
          icon="close-round"
          label={closeLabel}
          variant="primary"
          disabled={closeDisabled}
          onClick={onClose}
          className={quietDisabled}
        />
      </div>
    </div>
  );
}

/** Marks the footer as floating, so `Container` adds height5 under the body while it shows. */
FloatingFooter.floating = true;
