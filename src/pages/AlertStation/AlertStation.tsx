import { useMemo, useRef, useState } from 'react';
import { PortalNavigation } from '../../docs/examples/navigation';
import { exampleToday } from '../../docs/examples/realEstate';
import { AlertDashboard, rowId } from './AlertDashboard';
import { AlertEditor, NEW, type AlertEditorProps } from './AlertEditor';
import { AlertPanel, type Review } from './AlertPanel';
import { byName, colleagues, sampleAlerts, triggeredAlerts, type AlertRule } from './alerts';
import { alertNotification, Inbox, otherNotifications, type Notification } from './Inbox';
import { ReviewDashboard } from './ReviewDashboard';
import type { ReviewPlace } from './parts';

/** The person using the portal in the example. */
const me = colleagues[0];

const reviewedAtFirst: Record<string, Review> = {
  'ltv/canal': { by: 'Tom Becker', date: new Date(2026, 11, 1) },
  'noi-growth/segment-texas': { by: 'Sarah Johnson', date: new Date(2026, 10, 23) },
  'days-on-market/oakwood': { by: 'David Chen', date: new Date(2026, 10, 16) },
  'occupancy/westbrook': { by: 'Maria Lopez', date: new Date(2026, 9, 26) },
};
const unreadAtFirst = ['mention', 'bad-debt/brookside', 'occupancy/kingsway', 'occupancy/harbor'];

/** Which page of the flow is open. */
export type AlertStationView =
  | { page: 'station'; /** Triggered alert in the side panel. */ alert?: string }
  | { page: 'setup'; /** Alert to open; `new` for a new one. */ alert?: string }
  | { page: 'review'; /** Triggered alert. */ alert: string; /** `portfolio/Summary`. */ dashboard: string };

export interface AlertStationProps {
  /** Page open at first. */
  defaultView?: AlertStationView;
  /** Alerts at first. Default: the sample alerts. */
  defaultAlerts?: AlertRule[];
  /** Start with the Inbox open; an id also shows the dashboards of that alert. */
  defaultInbox?: boolean | string;
  /** Start with every notification read, or with none at all. */
  notifications?: 'unread' | 'read' | 'none';
  /** Every triggered alert is reviewed. */
  allReviewed?: boolean;
  /** Settings of the setup page at first (previews). */
  setup?: Pick<AlertEditorProps, 'defaultChanges' | 'defaultChecked' | 'defaultQuery' | 'defaultDeleting'>;
  collapsed?: boolean;
  /** First load of the page. */
  loading?: boolean;
  /** The alerts could not be loaded, until people try again. */
  failed?: boolean;
}

/**
 * The Alert Station, working from end to end: people set up alerts with thresholds on formulas and variables, see
 * what is triggered on its dashboard, get notifications in the Inbox and review each alert in a dashboard they pick.
 */
export function AlertStation({
  defaultView = { page: 'station' },
  defaultAlerts = sampleAlerts,
  defaultInbox = false,
  notifications: atFirst = 'unread',
  allReviewed = false,
  setup,
  collapsed: defaultCollapsed = false,
  loading = false,
  failed: defaultFailed = false,
}: AlertStationProps) {
  const [view, setView] = useState<AlertStationView>(defaultView);
  const [rules, setRules] = useState(() => [...defaultAlerts].sort(byName));
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [failed, setFailed] = useState(defaultFailed);
  const [reviews, setReviews] = useState<Record<string, Review>>(() =>
    allReviewed
      ? Object.fromEntries(triggeredAlerts(defaultAlerts).map((t) => [t.id, reviewedAtFirst[t.id] ?? { by: me.label, date: exampleToday }]))
      : reviewedAtFirst,
  );
  const [unread, setUnread] = useState(atFirst === 'unread' ? unreadAtFirst : []);
  /** When people were notified, for alerts that were added or changed here. */
  const [notified, setNotified] = useState<Record<string, Date>>({});

  const triggered = useMemo(() => triggeredAlerts(rules), [rules]);
  const waiting = triggered.filter((t) => !reviews[t.id]);
  const notifications: Notification[] =
    atFirst === 'none'
      ? []
      : [
          ...triggered.filter((t) => t.alert.people.includes(me.value)).map((t) => alertNotification(t, notified[t.id])),
          ...otherNotifications,
        ];
  const unreadNow = unread.filter((id) => notifications.some((n) => n.id === id));

  /** People opened an alert themselves, so the focus follows; not when the page starts with one. */
  const opened = useRef(false);
  const read = (id: string) => setUnread((u) => u.filter((x) => x !== id));
  const review = (id: string, on: boolean) => {
    setReviews(({ [id]: _, ...rest }) => (on ? { ...rest, [id]: { by: me.label, date: exampleToday } } : rest));
    if (on) read(id);
  };
  /** Opens a triggered alert in a dashboard, or in the Alert Station's side panel. Seeing it is reading it. */
  const openAlert = (id: string, place: ReviewPlace) => {
    opened.current = true;
    read(id);
    setView(place ? { page: 'review', alert: id, dashboard: place } : { page: 'station', alert: id });
  };

  const save = (rule: AlertRule) => {
    const next = [...rules.filter((r) => r.id !== rule.id), rule].sort(byName);
    const before = new Set(triggered.map((t) => t.id));
    // Values already past a new threshold notify people right away.
    const fresh = triggeredAlerts(next).filter((t) => t.alert.id === rule.id && !before.has(t.id));
    setRules(next);
    setNotified((n) => ({ ...n, ...Object.fromEntries(fresh.map((t) => [t.id, exampleToday])) }));
    if (fresh.length) setUnread((u) => [...u, ...fresh.filter((t) => t.alert.people.includes(me.value)).map((t) => t.id)]);
  };
  const remove = (id: string) => setRules((all) => all.filter((r) => r.id !== id));

  const station = () => setView({ page: 'station' });
  const navigation = (
    <PortalNavigation
      page="alerts"
      onPageChange={(id) => id === 'alerts' && station()}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      counts={{ inbox: unreadNow.length, alerts: failed || loading ? 0 : waiting.length }}
      defaultSubmenu={defaultInbox ? 'inbox' : undefined}
      inbox={(close) => (
        <Inbox
          notifications={notifications}
          unread={unreadNow}
          defaultPicking={typeof defaultInbox === 'string' ? defaultInbox : undefined}
          onOpen={(n, place) => {
            close();
            // The other notifications open pages outside this flow.
            if (n.triggered) openAlert(n.id, place);
            else read(n.id);
          }}
          onReadAll={() => setUnread([])}
          onClose={close}
        />
      )}
    />
  );

  if (view.page === 'setup') {
    return (
      <AlertEditor
        // Opened again for another alert: starts with that one.
        key={view.alert ?? ''}
        navigation={navigation}
        rules={rules}
        defaultOpen={view.alert}
        {...setup}
        onSave={save}
        onDelete={remove}
        onBack={station}
        loading={loading}
      />
    );
  }

  const open = triggered.find((t) => t.id === view.alert);
  if (view.page === 'review' && open) {
    const next = waiting.find((t) => t.id !== open.id && t.alert.dashboards.length > 0);
    return (
      <ReviewDashboard
        navigation={navigation}
        dashboard={view.dashboard}
        triggered={open}
        review={reviews[open.id]}
        next={next}
        onReviewed={(on) => review(open.id, on)}
        onNext={() => next && openAlert(next.id, next.alert.dashboards[0])}
        onEdit={() => setView({ page: 'setup', alert: open.alert.id })}
        onBack={station}
      />
    );
  }

  return (
    <AlertDashboard
      navigation={navigation}
      rules={rules}
      reviews={reviews}
      open={open?.id ?? null}
      panel={
        open && (
          <AlertPanel
            key={open.id}
            triggered={open}
            review={reviews[open.id]}
            focus={opened.current}
            onReviewed={(on) => review(open.id, on)}
            onReviewIn={(dashboard) => openAlert(open.id, dashboard)}
            onEdit={() => setView({ page: 'setup', alert: open.alert.id })}
            onClose={() => {
              station();
              // Back to the row it was opened from.
              requestAnimationFrame(() => document.getElementById(rowId(open.id))?.focus());
            }}
          />
        )
      }
      onOpen={(id) => openAlert(id, null)}
      onReviewIn={openAlert}
      onManage={() => setView({ page: 'setup' })}
      onNew={() => setView({ page: 'setup', alert: NEW })}
      loading={loading}
      failed={failed}
      onRetry={() => setFailed(false)}
    />
  );
}
