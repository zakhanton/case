import { useEffect, useId } from 'react';
import { Alert } from '../../components/Alert';
import { Button } from '../../components/Button';
import { Chart } from '../../components/Chart';
import { Container } from '../../components/Container';
import { PanelHeader } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Item, ItemActions, ItemContent, ItemGroup, ItemMedia, ItemTitle } from '../../components/Item';
import { chartRows, clientContacts, colleagues, dashboardOf, formatValue, textDate, type TriggeredAlert } from './alerts';
import { PanelSection, sentence, thresholdLines } from './parts';

/** Who reviewed an alert, and when. */
export interface Review {
  by: string;
  date: Date;
}

const names = (ids: string[], people: { value: string; label: string }[]) =>
  people
    .filter((p) => ids.includes(p.value))
    .map((p) => p.label)
    .join(', ');

/** A triggered alert next to the page: what happened, the last 12 months, where to review it and who knows about it. */
export function AlertPanel({
  triggered: t,
  review,
  focus,
  onReviewed,
  onReviewIn,
  onEdit,
  onClose,
}: {
  triggered: TriggeredAlert;
  review?: Review;
  /** People just opened it: the focus goes to the panel, which on a narrow screen lies over the page. */
  focus: boolean;
  onReviewed: (on: boolean) => void;
  onReviewIn: (dashboard: string) => void;
  onEdit: () => void;
  onClose: () => void;
}) {
  const id = useId();
  useEffect(() => {
    if (focus) document.getElementById(id)?.focus({ preventScroll: true });
  }, [focus, id]);
  const inbox = names(t.alert.people, colleagues);
  const email = names(t.alert.clients, clientContacts);
  return (
    <Container
      variant="drawer"
      inline
      id={id}
      tabIndex={-1}
      aria-label={`${t.alert.name}, ${t.object.label}`}
      header={<PanelHeader title={t.alert.name} subtitle={t.object.label} onClose={onClose} />}
      // The page behind it may be narrower than the drawer.
      className="max-w-full"
    >
      <div className="flex flex-col gap-xxl p-l">
        <Alert
          variant={review ? 'success' : t.level === 'critical' ? 'danger' : 'warning'}
          title={review ? `Reviewed by ${review.by} on ${textDate(review.date)}` : `${t.level === 'critical' ? 'Critical' : 'Warning'} threshold crossed`}
          description={sentence(t)}
          actions={
            <>
              <Button size="s" onClick={() => onReviewed(!review)}>
                {review ? 'Mark as Not Reviewed' : 'Mark as Reviewed'}
              </Button>
              <Button size="s" onClick={onEdit}>
                Edit Alert
              </Button>
            </>
          }
        />
        <PanelSection title="Last 12 Months">
          <Chart
            type="area"
            size="s"
            data={chartRows(t.alert.reference, [t.object.id])}
            category="month"
            series={[{ key: 'value', name: t.entry.name }]}
            format={(v) => formatValue(t.entry, v)}
            reference={thresholdLines(t.entry, t.alert.thresholds)}
            aria-label={`${t.entry.name} of ${t.object.label} in the last 12 months`}
            className="px-l"
          />
        </PanelSection>
        {t.alert.dashboards.length > 0 && (
          <PanelSection title="Review In">
            <ItemGroup aria-label="Review In">
              {t.alert.dashboards.map(dashboardOf).map((d) => (
                <Item key={d.id} as="button" onClick={() => onReviewIn(d.id)}>
                  <ItemMedia>
                    <Icon name={d.icon} />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{d.fullName}</ItemTitle>
                  </ItemContent>
                  <ItemActions>
                    <Icon name="expand-right" className="text-on-surface-muted" />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          </PanelSection>
        )}
        <PanelSection title="Notified">
          <dl className="flex flex-col gap-s px-l text-body-m">
            {inbox && (
              <div className="flex gap-l">
                <dt className="w-12 shrink-0 text-on-surface-muted">Inbox</dt>
                <dd className="min-w-0 text-on-surface">{inbox}</dd>
              </div>
            )}
            {email && (
              <div className="flex gap-l">
                <dt className="w-12 shrink-0 text-on-surface-muted">Email</dt>
                <dd className="min-w-0 text-on-surface">{email}</dd>
              </div>
            )}
          </dl>
        </PanelSection>
      </div>
    </Container>
  );
}
