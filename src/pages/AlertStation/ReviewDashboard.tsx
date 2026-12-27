import type { ReactNode } from 'react';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { KpiCard, type KpiDelta } from '../../components/KpiCard';
import { crossedThreshold } from '../../components/ThresholdBuilder';
import { PortfolioDashboard } from '../../docs/examples/dashboard';
import { DashboardChart, DashboardKpi, DashboardStatement } from '../../docs/examples/dashboardData';
import { AsOfDate, ChartWidget } from '../../docs/examples/realEstate';
import { DashboardItem, DashboardRow } from '../../templates/DashboardPage';
import { chartRows, dashboardOf, formatValue, seriesOf, thresholdText, type TriggeredAlert } from './alerts';
import type { Review } from './AlertPanel';
import { sentence, thresholdLines, titleCase } from './parts';

const occupancy = 'operational.current_physical_occupancy';

/** The KPI card of the alert's formula or variable, marked while its value is past a threshold. */
function AlertKpi({ triggered: t, objects, loading }: { triggered: TriggeredAlert; objects: string[]; loading: boolean }) {
  const { entry, alert } = t;
  const series = seriesOf(alert.reference, objects);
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
      date={<AsOfDate align="end" />}
      loading={loading}
      value={formatValue(entry, value)}
      alert={crossed && { label: thresholdText(entry, crossed), level: crossed.level }}
      delta={delta}
      comparison="vs last month"
      trend={series}
    />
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
            <DashboardKpi metric="noi" />
            <DashboardKpi metric={t.alert.reference === occupancy ? 'arrears' : 'occupancy'} />
          </DashboardRow>
          <DashboardRow>
            <DashboardItem width="two-thirds">
              <ChartWidget
                title={titleCase(t.entry.name)}
                info={t.entry.description}
                date="yesterday"
                period="segmented"
                loading={loading}
                chart={{
                  type: 'area',
                  data: chartRows(t.alert.reference, objects),
                  category: 'month',
                  series: [{ key: 'value', name: t.entry.name }],
                  format: (v) => formatValue(t.entry, v),
                  reference: thresholdLines(t.entry, t.alert.thresholds),
                }}
              />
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
