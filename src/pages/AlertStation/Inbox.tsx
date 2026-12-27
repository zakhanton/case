import { useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { Icon, type IconName } from '../../components/Icon';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../../components/Item';
import { NavigationSubmenu, NavigationSubmenuGroup } from '../../components/Navigation';
import { textDate, type TriggeredAlert } from './alerts';
import { LevelBadge, ReviewInPopup, valueText, type ReviewPlace } from './parts';

/** One notification. Each opens the page it is about; an alert first asks in which of its dashboards. */
export interface Notification {
  id: string;
  title: string;
  /** What happened, sentence case. */
  text: string;
  date: Date;
  icon: IconName;
  /** The triggered alert it is about. */
  triggered?: TriggeredAlert;
}

/** Notifications from other parts of the portal, so the alerts show in their context. */
export const otherNotifications: Notification[] = [
  {
    id: 'mention',
    title: 'Maria Lopez mentioned you',
    text: 'Willow Creek Apartments, 2027 budget',
    date: new Date(2026, 11, 14),
    icon: 'chat',
  },
  {
    id: 'budget',
    title: 'Budget ready for review',
    text: 'Elm Park Apartments, version 2',
    date: new Date(2026, 11, 8),
    icon: 'wallet-alt',
  },
  {
    id: 'import',
    title: 'Rent roll imported',
    text: 'Northgate Village, November 2026',
    date: new Date(2026, 11, 2),
    icon: 'download',
  },
];

export const alertNotification = (t: TriggeredAlert, date = t.since): Notification => ({
  id: t.crossing,
  title: `${t.alert.name}, ${t.object.label}`,
  text: valueText(t),
  date,
  icon: 'bell',
  triggered: t,
});

function NotificationItem({
  notification: n,
  defaultOpen,
  onOpen,
}: {
  notification: Notification;
  defaultOpen: boolean;
  onOpen: (place: ReviewPlace) => void;
}) {
  const [picking, setPicking] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const dashboards = n.triggered?.alert.dashboards ?? [];
  return (
    <div ref={root}>
      <Item
        as="button"
        selected={picking}
        aria-haspopup={dashboards.length ? 'dialog' : undefined}
        aria-expanded={dashboards.length ? picking : undefined}
        onClick={() => (dashboards.length ? setPicking(!picking) : onOpen(null))}
      >
        <ItemMedia>
          <Icon name={n.icon} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{n.title}</ItemTitle>
          <ItemDescription>
            {n.text} · {textDate(n.date)}
          </ItemDescription>
        </ItemContent>
        {n.triggered && (
          <ItemActions>
            <LevelBadge level={n.triggered.level} />
          </ItemActions>
        )}
      </Item>
      {picking && (
        <ReviewInPopup
          anchor={root}
          dashboards={dashboards}
          station
          onPick={(place) => {
            setPicking(false);
            onOpen(place);
          }}
          onDismiss={(reason) => {
            setPicking(false);
            if (reason === 'escape') root.current?.querySelector('button')?.focus();
          }}
        />
      )}
    </div>
  );
}

/** The Inbox: a panel beside the menu with the notifications, unread ones first. */
export function Inbox({
  notifications,
  unread,
  defaultPicking,
  onOpen,
  onReadAll,
  onClose,
}: {
  notifications: Notification[];
  /** Ids of the unread ones. */
  unread: string[];
  /** Id of the alert whose dashboards show at first (previews). */
  defaultPicking?: string;
  onOpen: (notification: Notification, place: ReviewPlace) => void;
  onReadAll: () => void;
  onClose: () => void;
}) {
  const latest = [...notifications].sort((a, b) => b.date.getTime() - a.date.getTime());
  const groups = [
    { label: 'New', items: latest.filter((n) => unread.includes(n.id)) },
    { label: 'Earlier', items: latest.filter((n) => !unread.includes(n.id)) },
  ].filter((g) => g.items.length > 0);
  return (
    <NavigationSubmenu
      title="Inbox"
      onClose={onClose}
      actions={
        <Button disabled={unread.length === 0} onClick={onReadAll}>
          Mark All as Read
        </Button>
      }
    >
      {groups.map((g) => (
        <NavigationSubmenuGroup key={g.label} label={g.label}>
          <ItemGroup variant="multiline" aria-label={g.label}>
            {g.items.map((n) => (
              <NotificationItem
                key={n.id}
                notification={n}
                defaultOpen={!!defaultPicking && n.triggered?.id === defaultPicking}
                onOpen={(place) => onOpen(n, place)}
              />
            ))}
          </ItemGroup>
        </NavigationSubmenuGroup>
      ))}
      {groups.length === 0 && (
        <Empty size="s">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="message" />
            </EmptyMedia>
            <EmptyTitle>No Notifications Yet</EmptyTitle>
            <EmptyDescription>Triggered alerts, mentions and budgets to review will show here.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </NavigationSubmenu>
  );
}
