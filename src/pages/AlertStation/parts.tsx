// Small parts the Alert Station's pages share.
import { useCallback, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Badge, type BadgeSize } from '../../components/Badge';
import type { ChartReference } from '../../components/Chart';
import { Container } from '../../components/Container';
import { PopupHeader } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Item, ItemContent, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from '../../components/Item';
import { levelLabel, thresholdNumber, type Threshold, type ThresholdLevel } from '../../components/ThresholdBuilder';
import type { Entry } from '../../docs/examples/formulasVariables';
import { FloatingPopup } from '../../lib/floating';
import { dashboardOf, formatValue, textDate, thresholdPhrase, type TriggeredAlert } from './alerts';

/** Status badge of a level: "Critical" or "Warning". */
export function LevelBadge({ level, size = 'xs' }: { level: ThresholdLevel; size?: BadgeSize }) {
  return <Badge size={size} variant={level === 'critical' ? 'danger-muted' : 'warning-muted'} label={levelLabel[level]} />;
}

/** The thresholds as lines of a chart, each with its level and limit: "Critical below 90%". */
export const thresholdLines = (entry: Entry | undefined, thresholds: Threshold[]): ChartReference[] =>
  thresholds.flatMap((t) => {
    const value = thresholdNumber(t.value);
    if (value === undefined) return [];
    return [
      {
        value,
        label: `${levelLabel[t.level]} ${thresholdPhrase(entry, t)}`,
        tone: t.level === 'critical' ? 'danger' : 'warning',
      } as const,
    ];
  });

/** "88.9%, below 90%". */
export const valueText = (t: TriggeredAlert) =>
  `${formatValue(t.entry, t.value)}, ${thresholdPhrase(t.entry, t.threshold)}`;

/** "Current physical occupancy is 88.9%, below 90% since 12/04/2026." */
export const sentence = (t: TriggeredAlert) => `${t.entry.name} is ${valueText(t)} since ${textDate(t.since)}.`;

/** Short words that stay lowercase inside a title. */
const minor = new Set('a an the and or of on per to in by for vs'.split(' '));
/** The name of a formula or variable as a widget title: "Loan to value" becomes "Loan to Value". */
export const titleCase = (text: string) =>
  text
    .split(' ')
    .map((w, i) => (i > 0 && minor.has(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .join(' ');

/** Where to open an alert: one of its dashboards, or `null` for the Alert Station itself. */
export type ReviewPlace = string | null;

/**
 * The popup people pick a dashboard in: the ones selected in the alert's setup, then the Alert Station, when the popup
 * opens from somewhere else (the Inbox).
 */
export function ReviewInPopup({
  anchor,
  dashboards,
  station = false,
  align = 'start',
  onPick,
  onDismiss,
}: {
  anchor: RefObject<HTMLElement | null>;
  dashboards: string[];
  station?: boolean;
  align?: 'start' | 'end';
  onPick: (place: ReviewPlace) => void;
  onDismiss: (reason: 'outside' | 'escape') => void;
}) {
  // Focus moves into the popup when it opens.
  const popup = useCallback((el: HTMLDivElement | null) => el?.querySelector<HTMLElement>('[data-slot="item"]')?.focus({ preventScroll: true }), []);
  return (
    <FloatingPopup anchor={anchor} align={align} flip onDismiss={onDismiss}>
      <div ref={popup} className="flex min-h-0 flex-col" onClick={(e) => e.stopPropagation()}>
        <Container size="s" role="dialog" aria-label="Review In" header={<PopupHeader title="Review In" />} className="max-w-full">
          <ItemGroup>
            {dashboards.map(dashboardOf).map((d) => (
              <Item key={d.id} as="button" onClick={() => onPick(d.id)}>
                <ItemMedia>
                  <Icon name={d.icon} />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{d.fullName}</ItemTitle>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
          {station && (
            <>
              {dashboards.length > 0 && <ItemSeparator />}
              <ItemGroup>
                <Item as="button" onClick={() => onPick(null)}>
                  <ItemMedia>
                    <Icon name="bell" />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>Alert Station</ItemTitle>
                  </ItemContent>
                </Item>
              </ItemGroup>
            </>
          )}
        </Container>
      </div>
    </FloatingPopup>
  );
}

/** Open state of a popup and the ref of what it opens from; closing with Escape gives the focus back to its button. */
export function usePopup(defaultOpen = false) {
  const [open, setOpen] = useState(defaultOpen);
  const anchor = useRef<HTMLDivElement>(null);
  const close = (reason?: 'outside' | 'escape') => {
    setOpen(false);
    if (reason === 'escape') anchor.current?.querySelector('button')?.focus();
  };
  return { open, anchor, toggle: () => setOpen((o) => !o), close };
}

/** The dashboards of an alert in a table row: one opens at once, several open a popup to pick from. */
export function ReviewInBadge({ dashboards, onPick }: { dashboards: string[]; onPick: (place: ReviewPlace) => void }) {
  const { open, anchor, toggle, close } = usePopup();
  if (!dashboards.length) return <span className="text-on-surface-muted">–</span>;
  const only = dashboards.length === 1 ? dashboardOf(dashboards[0]) : undefined;
  return (
    <div ref={anchor} className="inline-flex">
      <Badge
        variant="ghost"
        leadingIcon={only?.icon}
        trailingIcon={only ? 'expand-right' : 'expand-down'}
        label={only ? only.fullName : `${dashboards.length} dashboards`}
        aria-label={only ? `Review in ${only.fullName}` : `Review in one of ${dashboards.length} dashboards`}
        aria-haspopup={only ? undefined : 'dialog'}
        aria-expanded={only ? undefined : open}
        onClick={(e) => {
          // The badge never opens the row.
          e.stopPropagation();
          if (only) onPick(only.id);
          else toggle();
        }}
      />
      {open && <ReviewInPopup anchor={anchor} dashboards={dashboards} onPick={onPick} onDismiss={close} />}
    </div>
  );
}

/** A muted heading over a part of the side panel. */
export function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-s">
      <h3 className="px-l text-body-s font-medium text-on-surface-muted">{title}</h3>
      {children}
    </section>
  );
}
