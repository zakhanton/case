import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Alert } from '../../components/Alert';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Chart } from '../../components/Chart';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { FilterBadge } from '../../components/FilterBadge';
import { PageHeader } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { KpiCard, type KpiDelta } from '../../components/KpiCard';
import { PeriodPicker, periodFromDate, resolvePeriod, type PeriodValue } from '../../components/PeriodPicker';
import { Skeleton } from '../../components/Skeleton';
import { Switch } from '../../components/Switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableRowTrigger,
} from '../../components/Table';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';
import { DateBadge, objectKinds, objectOptions } from '../../docs/examples/dashboard';
import { asOfPresets, exampleToday, exampleYesterday, periodPresets, useAsOfDate, widgetActions } from '../../docs/examples/realEstate';
import { DashboardItem, DashboardPage, DashboardPageSkeleton, DashboardRow } from '../../templates/DashboardPage';
import {
  allAssets,
  bySeverity,
  cellDate,
  formatValue,
  inScope,
  lastYear,
  textDate,
  thresholdText,
  triggeredAlerts,
  triggeredByMonth,
  type AlertRule,
  type TriggeredAlert,
} from './alerts';
import type { Review } from './AlertPanel';
import { keepFocus, LevelBadge, ReviewInBadge, type ReviewPlace } from './parts';

/** How long the example "server" takes, in ms, as in the portal's other dashboards. */
const LOADING_TIME = 2000;

/** The last selection whose figures arrived, and whether a newer one is still loading. */
function useLoaded<T>(selection: T) {
  const query = JSON.stringify(selection);
  const [loaded, setLoaded] = useState(query);
  const loading = query !== loaded;
  useEffect(() => {
    if (query === loaded) return;
    const timer = setTimeout(() => setLoaded(query), LOADING_TIME);
    return () => clearTimeout(timer);
  }, [query, loaded]);
  return { loaded: useMemo(() => JSON.parse(loaded) as T, [loaded]), loading };
}

/** What every widget of the dashboard needs. */
interface WidgetData {
  rules: AlertRule[];
  objects: string[];
  reviews: Record<string, Review>;
  loading: boolean;
}

/** End of the month before a day. */
const monthBefore = (day: Date) => new Date(day.getFullYear(), day.getMonth(), 0);

/** One count of alerts, with its change since the end of last month: more alerts is bad news. */
function CountKpi({
  label,
  info,
  data,
  count,
  reviewed = false,
}: {
  label: string;
  info: string;
  data: WidgetData;
  count: (t: TriggeredAlert) => boolean;
  /** Shows how many are reviewed instead of the trend. */
  reviewed?: boolean;
}) {
  const { picker, day } = useAsOfDate('yesterday', 'end');
  const { rules, objects, loading } = data;
  const countOn = (on: Date) => triggeredAlerts(rules, on).filter(inScope(objects)).filter(count).length;
  const value = countOn(day);
  const all = triggeredAlerts(rules, day).filter(inScope(objects)).length;
  const change = value - countOn(monthBefore(day));
  const delta: KpiDelta = {
    value: `${change < 0 ? '−' : change > 0 ? '+' : ''}${Math.abs(change)}`,
    direction: change < 0 ? 'down' : change > 0 ? 'up' : 'flat',
    good: change <= 0,
  };
  return (
    <KpiCard
      label={label}
      info={info}
      date={picker}
      loading={loading}
      value={String(value)}
      {...(reviewed
        ? { target: all ? { label: loading ? 'Reviewed' : `${all - value} of ${all} reviewed`, progress: (all - value) / all } : undefined }
        : {
            delta,
            comparison: 'vs last month',
            trend: lastYear(day).map(countOn),
          })}
    />
  );
}

type SortKey = 'alert' | 'object' | 'level' | 'since' | 'status';
type Sort = { key: SortKey; dir: 'asc' | 'desc' } | null;

/** The triggered alerts, critical first, then the latest. A row opens the alert next to the page. */
function TriggeredTable({
  data,
  open,
  onOpen,
  onReviewIn,
}: {
  data: WidgetData;
  open?: TriggeredAlert;
  onOpen: (triggered: TriggeredAlert) => void;
  onReviewIn: (triggered: TriggeredAlert, dashboard: string) => void;
}) {
  const { picker, day } = useAsOfDate('yesterday', 'end');
  const [withReviewed, setWithReviewed] = useState(false);
  const [sort, setSort] = useState<Sort>(null);
  const { rules, objects, reviews, loading } = data;
  const all = triggeredAlerts(rules, day).filter(inScope(objects));
  // The panel can still show the alert of another day.
  const isOpen = (t: TriggeredAlert) => t.id === open?.id && t.day.getTime() === open.day.getTime();
  const listed = all.filter((t) => withReviewed || !reviews[t.crossing] || isOpen(t));

  const by: Record<SortKey, (a: TriggeredAlert, b: TriggeredAlert) => number> = {
    alert: (a, b) => a.alert.name.localeCompare(b.alert.name),
    object: (a, b) => a.object.label.localeCompare(b.object.label),
    // Milder first when ascending, as the levels build up.
    level: (a, b) => bySeverity(b, a),
    since: (a, b) => a.since.getTime() - b.since.getTime(),
    // Workflow order: new, then reviewed.
    status: (a, b) => Number(!!reviews[a.crossing]) - Number(!!reviews[b.crossing]),
  };
  const sorted = sort ? [...listed].sort((a, b) => by[sort.key](a, b) * (sort.dir === 'asc' ? 1 : -1)) : listed;
  // While new values load after an empty table, a few rows of any alerts give the skeletons their shape.
  const rows = loading && !sorted.length ? triggeredAlerts(rules).slice(0, 3) : sorted;
  const head = (key: SortKey) => ({
    sort: sort?.key === key && sort.dir,
    onSort: () => setSort(sort?.key !== key ? { key, dir: 'asc' } : sort.dir === 'asc' ? { key, dir: 'desc' } : null),
  });
  const value = (content: ReactNode) => (loading ? <Skeleton>{content}</Skeleton> : content);
  const empty = (
    <Empty role="status">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="check-ring" size={24} />
        </EmptyMedia>
        <EmptyTitle>{all.length ? 'All Alerts Reviewed' : 'Nothing Triggered'}</EmptyTitle>
        <EmptyDescription>
          {all.length
            ? `${all.length === 1 ? '1 alert is' : `${all.length} alerts are`} still past a threshold, and someone has looked at ${all.length === 1 ? 'it' : 'each of them'}.`
            : `Every value of the selected objects was within its thresholds on ${textDate(day)}.`}
        </EmptyDescription>
      </EmptyHeader>
      {all.length > 0 && (
        <EmptyContent>
          <Button
            size="s"
            onClick={() => {
              keepFocus('[data-alert]', 'main');
              setWithReviewed(true);
            }}
          >
            Show Reviewed Alerts
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );

  return (
    <Widget aria-busy={loading || undefined}>
      <WidgetHeader
        title="Triggered Alerts"
        info="Values past a threshold on the date of this widget. An alert leaves the list when it is reviewed or its value is back to normal."
        controls={<Switch title="Show reviewed" checked={withReviewed} onChange={(e) => setWithReviewed(e.target.checked)} />}
        actions={
          <>
            {picker}
            {widgetActions}
          </>
        }
      />
      <WidgetBody flush>
        <Table framed={false} size="m" empty={rows.length === 0 && (loading ? <Skeleton className="m-xxl h-height3" /> : empty)}>
          <TableHeader>
            <TableRow>
              <TableHead pinned {...head('alert')}>
                Alert
              </TableHead>
              <TableHead {...head('object')}>Object</TableHead>
              <TableHead {...head('level')}>Level</TableHead>
              <TableHead align="right">Value</TableHead>
              <TableHead>Threshold</TableHead>
              <TableHead {...head('since')}>Since</TableHead>
              <TableHead {...head('status')}>Status</TableHead>
              <TableHead>Review in</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((t) => (
              <TableRow key={t.id} selected={isOpen(t)} onClick={loading ? undefined : () => onOpen(t)}>
                <TableCell pinned className="whitespace-nowrap">
                  {loading ? value(t.alert.name) : <TableRowTrigger data-alert={t.id}>{t.alert.name}</TableRowTrigger>}
                </TableCell>
                <TableCell className="whitespace-nowrap">{value(t.object.label)}</TableCell>
                <TableCell>{value(<LevelBadge level={t.level} />)}</TableCell>
                <TableCell align="right" className="whitespace-nowrap tabular-nums">
                  {value(formatValue(t.entry, t.value))}
                </TableCell>
                <TableCell className="whitespace-nowrap">{value(thresholdText(t.entry, t.threshold))}</TableCell>
                <TableCell className="whitespace-nowrap">{value(cellDate(t.since))}</TableCell>
                <TableCell>
                  {value(
                    reviews[t.crossing] ? (
                      <Badge size="xs" variant="success-muted" label="Reviewed" />
                    ) : (
                      <Badge size="xs" variant="accent-muted" label="New" />
                    ),
                  )}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {value(
                    <ReviewInBadge
                      dashboards={t.alert.dashboards}
                      onPick={(place: ReviewPlace) => place && onReviewIn(t, place)}
                    />,
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </WidgetBody>
    </Widget>
  );
}

const levelSeries = [
  { key: 'warning', name: 'Warning', color: 'chart-sequential-2' },
  { key: 'critical', name: 'Critical', color: 'chart-sequential-4' },
] as const;
/** Alerts are counted in whole numbers, so the axis has no labels between them. */
const whole = (v: number) => (Number.isInteger(v) ? v.toLocaleString('en-US') : '');

/** Alerts at the end of each month of the period, up to the widget's date. */
function MonthlyChart({ data }: { data: WidgetData }) {
  const asOf = useAsOfDate();
  const [period, setPeriod] = useState<PeriodValue>('year');
  const range = resolvePeriod(period, periodPresets);
  const rows = triggeredByMonth(data.rules, data.objects, asOf.day).filter((_, i) => {
    const month = new Date(2026, i, 1);
    return month <= asOf.day && (!range || (month >= range.start && month <= range.end));
  });
  return (
    <Widget aria-busy={data.loading || undefined}>
      <WidgetHeader
        title="Alerts by Month"
        info="How many values were past a threshold at the end of each month, by the alerts as they are set up now."
        actions={widgetActions}
        date={asOf.picker}
        dateChanged={asOf.changed}
        toolbar={
          <PeriodPicker presets={periodPresets} value={period} onChange={setPeriod} max={exampleToday} today={exampleToday} />
        }
      />
      <WidgetBody>
        {data.loading || rows.some((r) => r.warning + r.critical > 0) ? (
          <Chart
            type="stacked-column"
            data={rows}
            category="month"
            series={[...levelSeries]}
            format={whole}
            loading={data.loading}
            aria-label="Triggered alerts by month"
          />
        ) : (
          <Empty size="s">
            <EmptyHeader>
              <EmptyTitle>Nothing Triggered</EmptyTitle>
              <EmptyDescription>No value was past a threshold at the end of these months.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </WidgetBody>
    </Widget>
  );
}

/** Objects a chart shows before they get too thin to read. */
const TOP = 6;

/** The objects with the most alerts. */
function ObjectChart({ data }: { data: WidgetData }) {
  const asOf = useAsOfDate();
  const found = triggeredAlerts(data.rules, asOf.day).filter(inScope(data.objects));
  const rows = [...new Set(found.map((t) => t.object.label))]
    .map((object) => {
      const own = found.filter((t) => t.object.label === object);
      return {
        object,
        warning: own.filter((t) => t.level === 'warning').length,
        critical: own.filter((t) => t.level === 'critical').length,
      };
    })
    .sort((a, b) => b.warning + b.critical - a.warning - a.critical || b.critical - a.critical || a.object.localeCompare(b.object))
    .slice(0, TOP);
  return (
    <Widget aria-busy={data.loading || undefined}>
      <WidgetHeader
        title="Alerts by Object"
        info="The assets, funds and segments with the most triggered alerts."
        actions={widgetActions}
        date={asOf.picker}
        dateChanged={asOf.changed}
      />
      <WidgetBody>
        {data.loading || rows.length ? (
          <Chart
            type="stacked-bar"
            data={rows}
            category="object"
            series={[...levelSeries]}
            format={whole}
            loading={data.loading}
            aria-label="Triggered alerts by object"
          />
        ) : (
          <Empty size="s">
            <EmptyHeader>
              <EmptyTitle>Nothing Triggered</EmptyTitle>
              <EmptyDescription>Objects with triggered alerts will be listed here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </WidgetBody>
    </Widget>
  );
}

export interface AlertDashboardProps {
  navigation: ReactNode;
  rules: AlertRule[];
  /** By crossing (`TriggeredAlert`). */
  reviews: Record<string, Review>;
  /** The triggered alert open in the side panel. */
  open?: TriggeredAlert;
  /** Date in the header at first. Default yesterday. */
  defaultDate?: Date;
  /** The side panel of the open alert. */
  panel?: ReactNode;
  onOpen: (triggered: TriggeredAlert) => void;
  onReviewIn: (triggered: TriggeredAlert, dashboard: string) => void;
  /** Called with the date in the header, to come back to. */
  onManage: (day: Date) => void;
  onNew: (day: Date) => void;
  /** First load. */
  loading?: boolean;
  /** The alerts could not be loaded. */
  failed?: boolean;
  onRetry?: () => void;
}

/** The Alert Station: how many alerts are triggered, which ones and where. */
export function AlertDashboard({
  navigation,
  rules,
  reviews,
  open,
  defaultDate,
  panel,
  onOpen,
  onReviewIn,
  onManage,
  onNew,
  loading,
  failed,
  onRetry,
}: AlertDashboardProps) {
  const [objects, setObjects] = useState(allAssets);
  const [favorites, setFavorites] = useState(['riverside', 'harbor', 'elm', 'fund-sunbelt', 'segment-texas']);
  const [date, setDate] = useState<PeriodValue>(defaultDate ? periodFromDate(defaultDate, asOfPresets) : 'yesterday');
  const day = resolvePeriod(date, asOfPresets)?.end ?? exampleYesterday;
  const shown = useLoaded({ objects, day: day.getTime() });
  const data: WidgetData = { rules, reviews, objects: shown.loaded.objects, loading: shown.loading };
  const none = !loading && !failed && rules.length === 0;

  const header = (
    <PageHeader
      title="Alert Station"
      badges={
        !none &&
        !failed && (
          <>
            <FilterBadge
              label="Objects"
              icon="3d-box"
              selection="multiple"
              options={objectOptions}
              kinds={objectKinds}
              favorites={favorites}
              onFavoritesChange={setFavorites}
              value={objects}
              onChange={setObjects}
            />
            <DateBadge value={date} onChange={setDate} />
          </>
        )
      }
      actions={
        !none &&
        !failed && (
          <>
            <Button onClick={() => onManage(day)}>Manage Alerts</Button>
            <Button variant="primary" leadingIcon="add-round" onClick={() => onNew(day)}>
              New Alert
            </Button>
          </>
        )
      }
    />
  );

  return (
    <DashboardPage
      navigation={navigation}
      header={header}
      date={new Date(shown.loaded.day)}
      loading={loading}
      skeleton={<DashboardPageSkeleton tableRows={10} />}
      panel={panel}
    >
      {failed ? (
        <Alert
          variant="danger"
          title="Alerts could not be loaded"
          description="Check your connection and try again."
          actions={
            <Button size="s" onClick={onRetry}>
              Try Again
            </Button>
          }
        />
      ) : none ? (
        <Empty outline>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="bell" size={24} />
            </EmptyMedia>
            <EmptyTitle>No Alerts Yet</EmptyTitle>
            <EmptyDescription>
              Set a threshold for a formula or variable, and people get a notification when a value crosses it.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="primary" leadingIcon="add-round" onClick={() => onNew(day)}>
              New Alert
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <DashboardRow>
            <CountKpi
              label="Triggered alerts"
              info="Values of the selected objects that are past a threshold of an active alert."
              data={data}
              count={() => true}
            />
            <CountKpi
              label="Critical alerts"
              info="Triggered alerts past a critical threshold."
              data={data}
              count={(t) => t.level === 'critical'}
            />
            <CountKpi
              label="Not reviewed"
              info="Triggered alerts nobody has marked as reviewed yet."
              data={data}
              count={(t) => !reviews[t.crossing]}
              reviewed
            />
          </DashboardRow>
          <DashboardRow>
            <TriggeredTable data={data} open={open} onOpen={onOpen} onReviewIn={onReviewIn} />
          </DashboardRow>
          <DashboardRow>
            <DashboardItem width="two-thirds">
              <MonthlyChart data={data} />
            </DashboardItem>
            <ObjectChart data={data} />
          </DashboardRow>
        </>
      )}
    </DashboardPage>
  );
}
