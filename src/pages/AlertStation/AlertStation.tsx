import { useMemo, useRef, useState } from 'react';
import { PortalNavigation } from '../../docs/examples/navigation';
import { exampleToday } from '../../docs/examples/realEstate';
import { AlertDashboard } from './AlertDashboard';
import { AlertEditor, type AlertEditorProps } from './AlertEditor';
import { AlertPanel, type Review } from './AlertPanel';
import {
  byName,
  colleagues,
  emptyAlert,
  sampleAlerts,
  settingsOf,
  triggeredAlerts,
  type AlertRule,
  type AlertSettings,
  type TriggeredAlert,
} from './alerts';
import { alertNotification, Inbox, otherNotifications, type Notification } from './Inbox';
import { ReviewDashboard } from './ReviewDashboard';
import { keepFocus, PAGE, type ReviewPlace } from './parts';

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
  | { page: 'station'; /** Triggered alert in the side panel. */ alert?: string; /** Day it was triggered on. */ day?: Date }
  | { page: 'setup'; /** Alert to open, default the first; `new` for a new one. */ alert?: string }
  | { page: 'review'; /** Triggered alert. */ alert: string; day?: Date; /** `portfolio/Summary`. */ dashboard: string };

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
  setup?: Pick<AlertEditorProps, 'defaultChecked' | 'defaultQuery' | 'defaultDeleting'> & {
    /** Unsaved changes of the open alert. */
    defaultChanges?: Partial<AlertSettings>;
  };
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
  setup: { defaultChanges, ...setup } = {},
  collapsed: defaultCollapsed = false,
  loading = false,
  failed: defaultFailed = false,
}: AlertStationProps) {
  const [view, setView] = useState<AlertStationView>(defaultView);
  const [rules, setRules] = useState(() => [...defaultAlerts].sort(byName));
  /** Unsaved changes in the setup, by alert id. They stay while people look at other pages. */
  const [drafts, setDrafts] = useState<Record<string, AlertSettings>>(() => {
    if (!defaultChanges || defaultView.page !== 'setup' || !defaultView.alert) return {};
    const saved = defaultAlerts.find((r) => r.id === defaultView.alert);
    return { [defaultView.alert]: { ...(saved ? settingsOf(saved) : emptyAlert()), ...defaultChanges } };
  });
  const created = useRef(0);
  const newId = () => `added-${++created.current}`;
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
  /** Another page of the flow. The control people used is gone with the old one, so the focus goes to the new page. */
  const go = (next: AlertStationView) => {
    keepFocus(...PAGE);
    setView(next);
  };
  /** Opens a triggered alert in a dashboard, or in the Alert Station's side panel. Seeing it is reading it. */
  const openAlert = (t: TriggeredAlert, place: ReviewPlace) => {
    opened.current = true;
    read(t.id);
    const at = { alert: t.id, day: t.day };
    if (place) go({ page: 'review', ...at, dashboard: place });
    else setView({ page: 'station', ...at });
  };
  /** Back to the row the alert was opened from, or to the one that took its place. */
  const closePanel = (id: string) => {
    const root = document.querySelector(`[data-alert="${CSS.escape(id)}"]`)?.closest('[data-slot="app-shell"]') ?? document;
    const rows = () => [...root.querySelectorAll<HTMLElement>('[data-alert]')];
    const at = rows().findIndex((r) => r.dataset.alert === id);
    setView({ page: 'station' });
    requestAnimationFrame(() => {
      const left = rows();
      const row = left.find((r) => r.dataset.alert === id) ?? left[Math.min(Math.max(at, 0), left.length - 1)];
      (row ?? root.querySelector<HTMLElement>('main'))?.focus({ preventScroll: !row });
    });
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

  const station = () => go({ page: 'station' });
  const navigation = (
    <PortalNavigation
      page="alerts"
      onPageChange={(id) => id === 'alerts' && station()}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      counts={{ inbox: unreadNow.length, alerts: failed || loading ? 0 : waiting.length }}
      defaultSubmenu={defaultInbox ? 'inbox' : undefined}
      inbox={({ back, close }) => (
        <Inbox
          notifications={notifications}
          unread={unreadNow}
          defaultPicking={typeof defaultInbox === 'string' ? defaultInbox : undefined}
          onOpen={(n, place) => {
            close();
            // The other notifications open pages outside this flow.
            if (n.triggered) openAlert(n.triggered, place);
            else read(n.id);
          }}
          onReadAll={() => setUnread([])}
          onClose={back}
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
        drafts={drafts}
        onDrafts={setDrafts}
        defaultOpen={view.alert}
        newId={newId}
        {...setup}
        onSave={save}
        onDelete={remove}
        onBack={station}
        loading={loading}
      />
    );
  }

  // On the day it was opened for: a widget can show an earlier date.
  const open = (view.day ? triggeredAlerts(rules, view.day) : triggered).find((t) => t.id === view.alert);
  if (view.page === 'review' && open) {
    const next = waiting.find((t) => t.id !== open.id);
    return (
      <ReviewDashboard
        navigation={navigation}
        dashboard={view.dashboard}
        triggered={open}
        review={reviews[open.id]}
        next={next}
        onReviewed={(on) => review(open.id, on)}
        // An alert that no dashboard shows opens in the Alert Station.
        onNext={() => next && openAlert(next, next.alert.dashboards[0] ?? null)}
        onEdit={() => go({ page: 'setup', alert: open.alert.id })}
        onBack={station}
      />
    );
  }

  return (
    <AlertDashboard
      navigation={navigation}
      rules={rules}
      reviews={reviews}
      open={open}
      defaultDate={view.day}
      panel={
        open && (
          <AlertPanel
            key={open.id}
            triggered={open}
            review={reviews[open.id]}
            focus={opened.current}
            onReviewed={(on) => review(open.id, on)}
            onReviewIn={(dashboard) => openAlert(open, dashboard)}
            onEdit={() => go({ page: 'setup', alert: open.alert.id })}
            onClose={() => closePanel(open.id)}
          />
        )
      }
      onOpen={(t) => openAlert(t, null)}
      onReviewIn={openAlert}
      onManage={() => go({ page: 'setup' })}
      onNew={() => go({ page: 'setup', alert: newId() })}
      loading={loading}
      failed={failed}
      onRetry={() => setFailed(false)}
    />
  );
}
