import { useEffect, useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { Button, IconButton } from '../Button';
import { Container } from '../Container';
import { Item, ItemContent, ItemGroup, ItemTitle } from '../Item';

/** An action of a footer whose actions collapse into More (`collapsibleActions`). */
export interface FloatingFooterAction {
  /** Button text, Title Case ("Exclude Globally"). */
  label: string;
  /** Text of its item in the More popup, sentence case ("Exclude globally"). Default: `label`. */
  itemLabel?: string;
  onClick?: () => void;
  disabled?: boolean;
}

export interface FloatingFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of selected items. The footer renders only while it is above 0. */
  count: number;
  /** Text of the count badge. Default: "{count} selected". */
  countLabel?: string;
  /** Up to 3 size `m` `primary` `Button`s in the middle (`success` or `danger` only when asked for). */
  actions?: ReactNode;
  /**
   * Instead of `actions`, for a footer with more than 3 actions that should all show on a wide page (an exception,
   * e.g. raw data): `primary` buttons while the pill fits on one line; when it doesn't, the last ones move one by
   * one into the More popup (as items, before `more`). The footer stays one line, never stacks.
   */
  collapsibleActions?: FloatingFooterAction[];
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

/** The More popup's items for collapsed actions. */
function CollapsedItems({ actions }: { actions: FloatingFooterAction[] }) {
  return (
    <ItemGroup>
      {actions.map((a) => (
        <Item key={a.label} as="button" disabled={a.disabled} onClick={a.onClick}>
          <ItemContent>
            <ItemTitle>{a.itemLabel ?? a.label}</ItemTitle>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  );
}

/**
 * How many collapsible actions fit as buttons. A hidden copy of the pill with every action and the More button
 * gives each button's width; on every resize the footer keeps as many buttons as fit in the space, from the first.
 */
function useCollapse(actions: FloatingFooterAction[] | undefined, hasMore: boolean, shown: boolean) {
  const space = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(actions?.length ?? 0);
  const count = actions?.length ?? 0;
  // Button texts: a change (Exclude Globally → Include Globally) changes the widths.
  const labels = actions?.map((a) => a.label).join('\n');
  useLayoutEffect(() => {
    const wrap = space.current;
    const copy = probe.current;
    if (!shown || !count || !wrap || !copy) return;
    const update = () => {
      const group = copy.querySelector<HTMLElement>('[data-slot="footer-actions"]');
      if (!group) return;
      const gap = parseFloat(getComputedStyle(group).columnGap) || 0;
      const buttons = [...group.children].slice(0, count).map((b) => b.getBoundingClientRect().width + gap);
      const more = (group.children[count] as HTMLElement).getBoundingClientRect().width;
      const full = copy.scrollWidth;
      const room = wrap.clientWidth;
      let next = count;
      if (hasMore || full - more - gap > room) {
        // With the More button: drop buttons from the end until the pill fits.
        let width = full;
        next = count;
        while (next > 0 && width > room) width -= buttons[--next];
      }
      setVisible(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [shown, count, hasMore, labels]);
  return { space, probe, visible };
}

/**
 * Whether the footer's one-line pill is wider than the space it has (a phone): measured on the pill as it is on one
 * line, then compared with the space on every resize.
 */
function useStacked(shown: boolean) {
  const space = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  const [stacked, setStacked] = useState(false);
  const state = useRef({ stacked: false, natural: 0 });
  useLayoutEffect(() => {
    const wrap = space.current;
    const bar = pill.current;
    if (!shown || !wrap || !bar) return;
    const update = () => {
      if (!state.current.stacked) state.current.natural = bar.scrollWidth;
      const next = state.current.natural > wrap.clientWidth;
      if (next !== state.current.stacked) {
        state.current.stacked = next;
        setStacked(next);
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(wrap);
    observer.observe(bar);
    return () => observer.disconnect();
  }, [shown]);
  return { space, pill, stacked };
}

/**
 * Footer for pages, popups, dropdowns and drawers. Appears over the body, `xxl` from its bottom edge,
 * only while items are selected: count badge, actions, close button. As wide as its content, never wider
 * than the parent minus `xxl` on each side. Its parent (the `Container`, or the page body) must be `relative`.
 *
 * When the pill does not fit on one line (a phone) it stacks into a full-width `rounded-2xl` card: the count badge
 * and a size `s` close button on the first line, the actions sharing the second line equally, no dividers.
 */
export function FloatingFooter({
  count,
  countLabel,
  actions,
  collapsibleActions,
  more,
  moreLabel = 'More actions',
  onClose,
  closeLabel = 'Cancel selection',
  className,
  ...rest
}: FloatingFooterProps) {
  const collapsing = !!collapsibleActions?.length;
  const { space, pill, stacked: wraps } = useStacked(count > 0 && !collapsing);
  const collapse = useCollapse(collapsibleActions, !!more, count > 0 && collapsing);
  const stacked = wraps && !collapsing;
  if (count < 1) return null;

  const shownActions = collapsing ? collapsibleActions.slice(0, collapse.visible) : [];
  const collapsed = collapsing ? collapsibleActions.slice(collapse.visible) : [];
  const moreContent =
    collapsed.length || more ? (
      <>
        {collapsed.length > 0 && <CollapsedItems actions={collapsed} />}
        {more}
      </>
    ) : null;
  const actionButtons = (list: FloatingFooterAction[]) =>
    list.map((a) => (
      <Button key={a.label} variant="primary" disabled={a.disabled} onClick={a.onClick}>
        {a.label}
      </Button>
    ));
  const setSpace = (el: HTMLDivElement | null) => {
    space.current = el;
    collapse.space.current = el;
  };

  return (
    <div ref={setSpace} className="pointer-events-none absolute inset-x-xxl bottom-xxl z-10 flex justify-center">
      {collapsing && (
        // Hidden copy with every action and the More button, measured to decide how many buttons fit. The empty
        // clipping box keeps it from widening any scrolling area around the footer.
        <div aria-hidden inert className="invisible absolute size-0 overflow-hidden">
          <div ref={collapse.probe} className="flex h-height3 w-max items-center gap-xl rounded-full pr-l pl-xl">
            <Badge variant="outline" size="xs" label={countLabel ?? `${count} selected`} interactive={false} />
            <Divider />
            <div data-slot="footer-actions" className="flex items-center gap-l">
              {actionButtons(collapsibleActions)}
              <IconButton icon="meatballs-menu" label={moreLabel} variant="primary" />
            </div>
            <Divider />
            <IconButton icon="close-round" label={closeLabel} variant="primary" />
          </div>
        </div>
      )}
      <div
        ref={pill}
        role="toolbar"
        aria-label="Selection"
        data-stacked={stacked || undefined}
        {...rest}
        className={clsx(
          'pointer-events-auto flex max-w-full items-center bg-primary text-on-primary shadow-lg',
          stacked
            ? 'w-full flex-wrap gap-l rounded-2xl p-l pl-xl'
            : 'h-height3 gap-xl rounded-full pr-l pl-xl',
          className,
        )}
      >
        <Badge variant="outline" size="xs" label={countLabel ?? `${count} selected`} interactive={false} />
        {!stacked && <Divider />}
        <div
          className={clsx(
            'flex min-w-0 items-center gap-l',
            // Stacked: the actions take the whole second line, buttons sharing it equally.
            stacked && 'order-last basis-full *:flex-1',
          )}
        >
          {collapsing ? actionButtons(shownActions) : actions}
          {moreContent && <More label={moreLabel}>{moreContent}</More>}
        </div>
        {!stacked && <Divider />}
        <IconButton
          icon="close-round"
          label={closeLabel}
          variant="primary"
          size={stacked ? 's' : 'm'}
          className={clsx(stacked && 'ml-auto')}
          onClick={onClose}
        />
      </div>
    </div>
  );
}

/** Marks the footer as floating, so `Container` adds height5 under the body while it shows. */
FloatingFooter.floating = true;
