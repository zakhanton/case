import type { ReactNode } from 'react';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { Chart } from '../../components/Chart';
import { KpiCard, type KpiDelta } from '../../components/KpiCard';
import { crossedThreshold } from '../../components/ThresholdBuilder';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';
import { PortfolioDashboard } from '../../docs/examples/dashboard';
import { DashboardChart, DashboardKpi, DashboardStatement } from '../../docs/examples/dashboardData';
import { useAsOfDate, widgetActions } from '../../docs/examples/realEstate';
import { DashboardItem, DashboardRow } from '../../templates/DashboardPage';
import { chartRows, dashboardOf, formatValue, levelText, yearOf, type TriggeredAlert } from './alerts';
import type { Review } from './AlertPanel';
import { chartFormat, sentence, thresholdLines, titleCase, yearTitle } from './parts';

/** The dashboard's own KPI cards, by the formula they show: the alert's card takes the place of its own. */
const ownKpis = [
  { metric: 'noi', reference: 'operational.noi' },
  { metric: 'occupancy', reference: 'operational.current_physical_occupancy' },
  { metric: 'arrears', reference: '' },
] as const;

interface AlertWidgetProps {
  triggered: TriggeredAlert;
  objects: string[];
  loading: boolean;
}

/** The KPI card of the alert's formula or variable, marked while its value is past a threshold. */
function AlertKpi({ triggered: t, objects, loading }: AlertWidgetProps) {
  const { picker, day } = useAsOfDate('yesterday', 'end');
  const { entry, alert } = t;
  const series = yearOf(alert.reference, objects, day);
  const [value, before] = [series[11], series[10]];
  const crossed = crossedThreshold(value, alert.thresholds);
  const change = value - before;
  // Away from the threshold is good news.
  const good = t.threshold.condition === 'below' ? change >= 0 : change <= 0;
  const points = entry.valueType === 'percentage';
  const size = points ? `${Math.abs(change).toFixed(1)} pp` : `${Math.abs((change / before) * 100).toFixed(1)}%`;
  const flat = Number.parseFloat(size) === 0;
  const delta: KpiDelta = {
    value: flat ? size : `${change < 0 ? '−' : '+'}${size}`,
    direction: flat ? 'flat' : change < 0 ? 'down' : 'up',
    good,
  };
  return (
    <KpiCard
      label={entry.name}
      info={entry.description}
      date={picker}
      loading={loading}
      value={formatValue(entry, value)}
      alert={crossed && { label: levelText(entry, crossed), level: crossed.level }}
      delta={delta}
      comparison="vs last month"
      trend={series}
    />
  );
}

/** The 12 months behind that card, with the thresholds. */
function AlertChart({ triggered: t, objects, loading }: AlertWidgetProps) {
  const { picker, day, changed } = useAsOfDate();
  return (
    <Widget aria-busy={loading || undefined}>
      <WidgetHeader
        title={`${titleCase(t.entry.name)}, ${yearTitle(day)}`}
        info={t.entry.description}
        actions={widgetActions}
        date={picker}
        dateChanged={changed}
      />
      <WidgetBody>
        <Chart
          type="area"
          data={chartRows(t.alert.reference, objects, day)}
          category="month"
          series={[{ key: 'value', name: t.entry.name }]}
          format={chartFormat(t.entry)}
          reference={thresholdLines(t.entry, t.alert.thresholds)}
          loading={loading}
          aria-label={`${t.entry.name} by month with the thresholds`}
        />
      </WidgetBody>
    </Widget>
  );
}

/**
 * One of the alert's dashboards, opened to review it: the alert above the rows, the object it is about already
 * selected, its KPI card marked and its chart with the thresholds.
 */
export function ReviewDashboard({
  navigation,
  dashboard,
  triggered: t,
  review,
  next,
  onReviewed,
  onNext,
  onEdit,
  onBack,
}: {
  navigation: ReactNode;
  /** `portfolio/Summary`. */
  dashboard: string;
  triggered: TriggeredAlert;
  review?: Review;
  /** The next alert nobody has reviewed. */
  next?: TriggeredAlert;
  onReviewed: (on: boolean) => void;
  onNext: () => void;
  onEdit: () => void;
  onBack: () => void;
}) {
  const name = `${t.alert.name}, ${t.object.label}`;
  return (
    <PortfolioDashboard
      // Another alert starts with its own object selected.
      key={`${t.id}-${dashboard}`}
      navigation={navigation}
      title={dashboardOf(dashboard).fullName}
      backTitle="Alert Station"
      onBack={onBack}
      initialObjects={[t.object.id]}
      initialDate={t.day}
      alert={
        review ? (
          <Alert
            variant="success"
            title={`${name}: reviewed`}
            description={next ? `Next to review: ${next.alert.name}, ${next.object.label}.` : 'Every triggered alert is reviewed.'}
            actions={
              <>
                {next && (
                  <Button size="s" variant="primary" trailingIcon="expand-right" onClick={onNext}>
                    Next Alert
                  </Button>
                )}
                <Button size="s" onClick={() => onReviewed(false)}>
                  Mark as Not Reviewed
                </Button>
              </>
            }
          />
        ) : (
          <Alert
            variant={t.level === 'critical' ? 'danger' : 'warning'}
            title={name}
            description={sentence(t)}
            actions={
              <>
                <Button size="s" variant="primary" onClick={() => onReviewed(true)}>
                  Mark as Reviewed
                </Button>
                <Button size="s" onClick={onEdit}>
                  Edit Alert
                </Button>
              </>
            }
          />
        )
      }
    >
      {({ objects, loading }) => (
        <>
          <DashboardRow>
            <AlertKpi triggered={t} objects={objects} loading={loading} />
            {ownKpis
              .filter((k) => k.reference !== t.alert.reference)
              .slice(0, 2)
              .map((k) => (
                <DashboardKpi key={k.metric} metric={k.metric} />
              ))}
          </DashboardRow>
          <DashboardRow>
            <DashboardItem width="two-thirds">
              <AlertChart triggered={t} objects={objects} loading={loading} />
            </DashboardItem>
            <DashboardChart metric="leaseExpiry" title="Lease Expiry Profile" date="yesterday" />
          </DashboardRow>
          <DashboardRow>
            <DashboardStatement />
          </DashboardRow>
        </>
      )}
    </PortfolioDashboard>
  );
}
