import { useState, type ReactNode } from 'react';
import { Badge } from '../../components/Badge';
import { Button, IconButton } from '../../components/Button';
import { Chart } from '../../components/Chart';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { FilterBadge } from '../../components/FilterBadge';
import { FloatingFooter, ModalFooter } from '../../components/Footer';
import { PageHeader, PanelHeader, PopupHeader } from '../../components/Header';
import { Icon } from '../../components/Icon';
import { Input, SelectInput } from '../../components/Input';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupLabel,
  ItemMedia,
  ItemTitle,
  ItemTrigger,
} from '../../components/Item';
import { Label } from '../../components/Label';
import { MultiSelect } from '../../components/MultiSelect';
import { RadioButton, RadioGroup } from '../../components/RadioButton';
import { Switch } from '../../components/Switch';
import { ThresholdBuilder, thresholdNumber, thresholdProblems, type ThresholdLevel } from '../../components/ThresholdBuilder';
import { Tooltip } from '../../components/Tooltip';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';
import { objectKinds, objectOptions } from '../../docs/examples/dashboard';
import { FloatingPopup } from '../../lib/floating';
import { EditorField, EditorFields, EditorPage } from '../../templates/EditorPage';
import {
  alertEntries,
  alertProblems,
  bySeverity,
  chartRows,
  clientContacts,
  colleagues,
  counted,
  dashboardsWith,
  emptyAlert,
  entryOf,
  formatValue,
  hasProblems,
  kindIcon,
  levelOf,
  repeats,
  seriesOf,
  thresholdPhrase,
  thresholdText,
  unitsOf,
  worseSide,
  type AlertRule,
  type AlertSettings,
  type Repeat,
} from './alerts';
import { LevelBadge, thresholdLines, titleCase, usePopup } from './parts';

/** Id of the alert being added, while it is not saved. */
export const NEW = 'new';

const fields: (keyof AlertSettings)[] = ['name', 'reference', 'objects', 'thresholds', 'dashboards', 'people', 'clients', 'repeat'];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const settingsOf = (r: AlertRule): AlertSettings => Object.fromEntries(fields.map((f) => [f, r[f]])) as unknown as AlertSettings;

/** The objects past a threshold now, the most serious first. */
const pastNow = (alert: AlertSettings) =>
  alert.objects
    .flatMap((id) => {
      const level = entryOf(alert.reference) && levelOf(alert, id);
      const object = objectOptions.find((o) => o.id === id);
      return level && object ? [{ id, object, level, value: seriesOf(alert.reference, [id])[11] }] : [];
    })
    .sort((a, b) => bySeverity(a, b) || a.object.label.localeCompare(b.object.label));

// ---------------------------------------------------------------------------------------------------------------
// The list

type Status = 'triggered' | 'quiet' | 'paused';
const statuses: { value: Status; label: string }[] = [
  { value: 'triggered', label: 'Triggered now' },
  { value: 'quiet', label: 'Nothing triggered' },
  { value: 'paused', label: 'Paused' },
];
const statusOf = (r: AlertRule): Status => (!r.active ? 'paused' : pastNow(r).length ? 'triggered' : 'quiet');

/** Filter button of the list: checkbox items by status; at least one stays on. */
function StatusFilter({ shown, onChange }: { shown: Status[]; onChange: (shown: Status[]) => void }) {
  const { open, anchor, toggle, close } = usePopup();
  return (
    <div ref={anchor} className="inline-flex">
      <IconButton
        icon="filter-alt-2"
        label="Filter"
        dot={shown.length < statuses.length ? 'accent' : undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={toggle}
      />
      {open && (
        <FloatingPopup anchor={anchor} align="end" onDismiss={close}>
          <Container size="s" role="dialog" aria-label="Status" header={<PopupHeader title="Status" />} className="max-w-full">
            <ItemGroup aria-label="Status">
              {statuses.map((s) => (
                <Item key={s.value} as="label" selected={shown.includes(s.value)}>
                  <ItemMedia>
                    <Checkbox
                      checked={shown.includes(s.value)}
                      onChange={(e) => {
                        const next = statuses.map((x) => x.value).filter((v) => (v === s.value ? e.target.checked : shown.includes(v)));
                        if (next.length) onChange(next);
                      }}
                    />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{s.label}</ItemTitle>
                  </ItemContent>
                </Item>
              ))}
            </ItemGroup>
          </Container>
        </FloatingPopup>
      )}
    </div>
  );
}

/** How many objects are past a threshold, in the color of the most serious one. */
function TriggeredCount({ alert }: { alert: AlertRule }) {
  const past = pastNow(alert);
  if (!past.length) return null;
  const critical = past.filter((o) => o.level === 'critical').length;
  const text = `${critical ? `${critical} critical, ` : ''}${counted(past.length - critical, 'warning')}`;
  return (
    <Tooltip portal title="Triggered Now" content={text}>
      <span className="inline-flex" aria-label={`Triggered now: ${past.length}`}>
        <Badge size="xs" variant={past[0].level === 'critical' ? 'danger-muted' : 'warning-muted'} label={past.length} />
      </span>
    </Tooltip>
  );
}

function AlertList({
  rules,
  current,
  unsaved,
  onOpen,
}: {
  rules: AlertRule[];
  current: string;
  unsaved: string[];
  onOpen: (id: string) => void;
}) {
  return (
    <ItemGroup variant="double" aria-label="Alerts">
      {rules.map((r) => {
        const entry = entryOf(r.reference);
        return (
          <Item key={r.id} selected={r.id === current} onClick={() => onOpen(r.id)}>
            <ItemTrigger aria-label={r.name} aria-current={r.id === current || undefined} />
            <ItemMedia>
              <Icon name={entry ? kindIcon[entry.kind] : 'database'} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{r.name}</ItemTitle>
              <ItemDescription>{r.thresholds.map((t, i) => (i ? thresholdPhrase : thresholdText)(entry, t)).join(', ')}</ItemDescription>
            </ItemContent>
            <ItemActions>
              {unsaved.includes(r.id) && <Badge variant="warning-muted" size="xs" label="Unsaved" />}
              {r.active ? <TriggeredCount alert={r} /> : <Badge variant="secondary" size="xs" interactive={false} label="Paused" />}
            </ItemActions>
          </Item>
        );
      })}
    </ItemGroup>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// The cards of an alert

interface CardProps {
  draft: AlertSettings;
  onChange: (change: Partial<AlertSettings>) => void;
}

function SettingsCard({
  title,
  controls,
  actions,
  problems,
  draft,
  onChange,
}: CardProps & {
  title: string;
  controls?: ReactNode;
  actions?: ReactNode;
  problems: { reference?: string; name?: string };
}) {
  const pick = (reference: string) => {
    const before = entryOf(draft.reference);
    const entry = entryOf(reference)!;
    onChange({
      reference,
      // The name follows the formula until people write their own.
      name: !draft.name || draft.name === before?.name ? entry.name : draft.name,
      // Every dashboard that shows it, to start with. The ones picked for another formula may not show this one.
      dashboards: dashboardsWith(reference).flatMap((g) => g.options.map((o) => o.id)),
      // A limit in percent means nothing in dollars. Empty thresholds start on the side where the value gets worse.
      thresholds: draft.thresholds.map((t) => {
        const value = before && before.valueType !== entry.valueType ? '' : t.value;
        return { ...t, value, condition: value ? t.condition : worseSide(reference) };
      }),
    });
  };
  return (
    <Widget>
      <WidgetHeader title={title} controls={controls} actions={actions} />
      <WidgetBody>
        <EditorFields>
          <EditorField>
            <SelectInput
              label="Formula or Variable"
              placeholder="Select a formula or variable"
              search="Search formulas and variables"
              options={alertEntries.map((e) => ({ value: e.id, label: e.name, icon: kindIcon[e.kind] }))}
              value={draft.reference}
              onChange={pick}
              error={problems.reference}
            />
          </EditorField>
          <EditorField>
            <Input
              label="Name"
              placeholder="Low occupancy"
              value={draft.name}
              error={problems.name}
              onChange={(e) => onChange({ name: e.target.value })}
            />
          </EditorField>
          <EditorField full>
            <fieldset className="min-w-0">
              <Label as="legend" className="mb-s">
                Objects
              </Label>
              <FilterBadge
                label="Objects"
                icon="3d-box"
                selection="multiple"
                options={objectOptions}
                kinds={objectKinds}
                value={draft.objects}
                onChange={(objects) => onChange({ objects })}
              />
            </fieldset>
          </EditorField>
        </EditorFields>
      </WidgetBody>
    </Widget>
  );
}

function ThresholdsCard({
  draft,
  onChange,
  problems,
  past,
  object,
  onObject,
}: CardProps & {
  problems: Record<string, string>;
  /** How many objects are past a threshold with these settings. */
  past: number;
  /** Object whose values the chart shows. */
  object: string;
  onObject: (id: string) => void;
}) {
  const entry = entryOf(draft.reference);
  const units = unitsOf(entry);
  return (
    <Widget>
      <WidgetHeader
        title="Thresholds"
        info="A value past one of these limits triggers the alert. Every object is checked on its own, once a day."
      />
      <WidgetBody className="gap-xxl">
        <ThresholdBuilder {...units} value={draft.thresholds} onChange={(thresholds) => onChange({ thresholds })} problems={problems} />
        {entry && (
          <div className="flex flex-col gap-l">
            <div className="flex flex-wrap items-center gap-l">
              <h4 className="text-body-m font-medium text-on-surface">{titleCase(entry.name)}, Last 12 Months</h4>
              <FilterBadge
                label="Object"
                icon="3d-box"
                selection="single"
                options={objectOptions.filter((o) => draft.objects.includes(o.id))}
                kinds={objectKinds.filter((k) => objectOptions.some((o) => o.kind === k.value && draft.objects.includes(o.id)))}
                value={[object]}
                onChange={([id]) => onObject(id)}
              />
              {/* The card with the list may be far below. */}
              <p className="text-body-s text-on-surface-muted">
                {past} of {counted(draft.objects.length, 'object')} past a threshold now
              </p>
            </div>
            <Chart
              type="area"
              size="s"
              data={chartRows(entry.id, [object])}
              category="month"
              series={[{ key: 'value', name: entry.name }]}
              format={(v) => formatValue(entry, v)}
              reference={thresholdLines(entry, draft.thresholds)}
              aria-label={`${entry.name} in the last 12 months with the thresholds`}
            />
          </div>
        )}
      </WidgetBody>
    </Widget>
  );
}

function ReviewInCard({ draft, onChange }: CardProps) {
  const groups = dashboardsWith(draft.reference);
  const toggle = (id: string, on: boolean) =>
    // Kept in the order of the list.
    onChange({
      dashboards: groups.flatMap((g) => g.options.map((o) => o.id)).filter((x) => (x === id ? on : draft.dashboards.includes(x))),
    });
  return (
    <Widget>
      <WidgetHeader
        title="Review In"
        info="Dashboards people can open the alert in, from the Inbox, the Alert Station and emails. The list has the dashboards that show this formula or variable."
      />
      <WidgetBody flush>
        {groups.length ? (
          // Two columns while the card is wide enough; no group is split between them.
          <div className="@container px-l">
            <div className="gap-l cq-sm:columns-2">
              {groups.map((g) => (
                <div key={g.label} className="break-inside-avoid pb-l">
                  <ItemGroupLabel>{g.label}</ItemGroupLabel>
                  <ItemGroup aria-label={g.label}>
                    {g.options.map((o) => (
                      <Item key={o.id} as="label" selected={draft.dashboards.includes(o.id)}>
                        <ItemMedia>
                          <Checkbox checked={draft.dashboards.includes(o.id)} onChange={(e) => toggle(o.id, e.target.checked)} />
                        </ItemMedia>
                        <ItemMedia>
                          <Icon name={o.icon} />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>{o.name}</ItemTitle>
                        </ItemContent>
                      </Item>
                    ))}
                  </ItemGroup>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Empty size="s">
            <EmptyHeader>
              <EmptyTitle>{draft.reference ? 'Not on a Dashboard Yet' : 'No Formula or Variable Yet'}</EmptyTitle>
              <EmptyDescription>
                {draft.reference
                  ? 'No dashboard shows this formula or variable. The alert opens in the Alert Station.'
                  : 'Select one to see the dashboards that show it.'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </WidgetBody>
    </Widget>
  );
}

function NotificationsCard({ draft, onChange, problem }: CardProps & { problem?: string }) {
  return (
    <Widget>
      <WidgetHeader title="Notifications" />
      <WidgetBody>
        <EditorFields>
          <EditorField>
            <MultiSelect
              label="Inbox"
              addLabel="Add Person"
              options={colleagues}
              value={draft.people}
              onChange={(people) => onChange({ people })}
              error={problem}
            />
          </EditorField>
          <EditorField>
            <MultiSelect
              label="Email to Clients"
              addLabel="Add Contact"
              options={clientContacts}
              value={draft.clients}
              onChange={(clients) => onChange({ clients })}
            />
          </EditorField>
          <EditorField full>
            <RadioGroup label="How Often" value={draft.repeat} onChange={(repeat) => onChange({ repeat: repeat as Repeat })}>
              {repeats.map((r) => (
                <RadioButton key={r.value} value={r.value} title={r.label} />
              ))}
            </RadioGroup>
          </EditorField>
        </EditorFields>
      </WidgetBody>
    </Widget>
  );
}

/** The objects past a threshold with the settings as they are on screen, saved or not. A click shows the object in the chart. */
function PastNowCard({ draft, object, onObject }: { draft: AlertSettings; object: string; onObject: (id: string) => void }) {
  const entry = entryOf(draft.reference);
  const past = pastNow(draft);
  const ready = entry && draft.thresholds.some((t) => thresholdNumber(t.value) !== undefined);
  const count = (level: ThresholdLevel) => past.filter((o) => o.level === level).length;
  return (
    <Widget>
      <WidgetHeader
        title="Past a Threshold Now"
        info="Objects past a threshold with these settings, by yesterday's values. Select one to see it in the chart."
      />
      <WidgetBody flush>
        {past.length ? (
          <div className="flex flex-col gap-s px-l pb-l">
            <p className="px-l text-body-s text-on-surface-muted">
              {past.length} of {counted(draft.objects.length, 'object')}
              {count('critical') > 0 && `, ${count('critical')} critical`}
            </p>
            <ItemGroup aria-label="Past a Threshold Now">
              {past.map((o) => (
                <Item key={o.id} as="button" selected={o.id === object} aria-pressed={o.id === object} onClick={() => onObject(o.id)}>
                  <ItemMedia>
                    <Icon name={objectKinds.find((k) => k.value === o.object.kind)?.icon ?? '3d-box'} />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{o.object.label}</ItemTitle>
                  </ItemContent>
                  <ItemActions>
                    <span className="text-body-m text-on-surface tabular-nums">{formatValue(entry, o.value)}</span>
                    <LevelBadge level={o.level} />
                  </ItemActions>
                </Item>
              ))}
            </ItemGroup>
          </div>
        ) : (
          <Empty size="s">
            <EmptyHeader>
              <EmptyTitle>{ready ? 'Nothing Past a Threshold' : 'No Threshold Yet'}</EmptyTitle>
              <EmptyDescription>
                {ready
                  ? `All values are within the thresholds: ${counted(draft.objects.length, 'object')} checked.`
                  : 'Select a formula or variable and enter a value to see which objects are past it.'}
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </WidgetBody>
    </Widget>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// The page

export interface AlertEditorProps {
  navigation: ReactNode;
  rules: AlertRule[];
  /** Id of the alert open at first; `new` for a new one, `''` for none. */
  defaultOpen?: string;
  /** Unsaved changes of that alert at first (previews). */
  defaultChanges?: Partial<AlertSettings>;
  /** Start with what is missing shown (previews). */
  defaultChecked?: boolean;
  /** Search text at first. */
  defaultQuery?: string;
  /** Start with the delete confirmation open (previews). */
  defaultDeleting?: boolean;
  onSave: (rule: AlertRule) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  loading?: boolean;
}

/** Alerts: the list on the left, the settings of the open one on the right. */
export function AlertEditor({
  navigation,
  rules,
  defaultOpen = '',
  defaultChanges,
  defaultChecked = false,
  defaultQuery = '',
  defaultDeleting = false,
  onSave,
  onDelete,
  onBack,
  loading,
}: AlertEditorProps) {
  const [current, setCurrent] = useState(defaultOpen);
  // An alert picked before the page opened is what people came for, also on a phone.
  const [record, setRecord] = useState(!!defaultOpen);
  const [query, setQuery] = useState(defaultQuery);
  const [shown, setShown] = useState<Status[]>(statuses.map((s) => s.value));
  const [drafts, setDrafts] = useState<Record<string, AlertSettings>>(() => {
    if (!defaultChanges) return {};
    const saved = rules.find((r) => r.id === defaultOpen);
    return { [defaultOpen]: { ...(saved ? settingsOf(saved) : emptyAlert()), ...defaultChanges } };
  });
  /** People tried to save: everything that is missing shows. */
  const [checked, setChecked] = useState(defaultChecked);
  const [deleting, setDeleting] = useState(defaultDeleting);
  const [previewed, setPreviewed] = useState<string>();
  const [created, setCreated] = useState(0);

  const isNew = current === NEW;
  const rule = rules.find((r) => r.id === current);
  const saved = rule ? settingsOf(rule) : emptyAlert();
  const draft = drafts[current] ?? saved;
  const changes = fields.filter((f) => !same(draft[f], saved[f])).length;
  const all = alertProblems(draft);
  const blocked = hasProblems(all);
  // Before people try to save, only a value they typed can be wrong; empty fields are not filled in yet.
  const problems: Partial<typeof all> & Pick<typeof all, 'thresholds'> = checked
    ? all
    : {
        thresholds: Object.fromEntries(
          Object.entries(thresholdProblems(draft.thresholds, (v) => formatValue(entryOf(draft.reference), v))).filter(
            ([id]) => draft.thresholds.find((t) => t.id === id)?.value,
          ),
        ),
      };

  const past = entryOf(draft.reference) ? pastNow(draft) : [];
  // The chart starts with the object that needs attention most.
  const object = previewed && draft.objects.includes(previewed) ? previewed : (past[0]?.id ?? draft.objects[0]);

  const open = (id: string) => {
    if (id !== current) {
      setCurrent(id);
      setChecked(false);
      setPreviewed(undefined);
    }
    setRecord(true);
  };
  const close = () => {
    setRecord(false);
    if (isNew) setCurrent('');
  };
  const change = (part: Partial<AlertSettings>) => setDrafts({ ...drafts, [current]: { ...draft, ...part } });
  const drop = (id: string) => setDrafts(({ [id]: _, ...rest }) => rest);
  const save = () => {
    if (blocked) {
      setChecked(true);
      // The first field to fix gets the focus.
      requestAnimationFrame(() => {
        const field = document.querySelector<HTMLElement>('[data-slot="editor-page-record"] [aria-invalid="true"]');
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: 'center' });
      });
      return;
    }
    const id = isNew ? `alert-${created + 1}` : current;
    onSave({ ...draft, name: draft.name.trim(), id, active: rule?.active ?? true });
    if (isNew) setCreated(created + 1);
    drop(current);
    setChecked(false);
    setCurrent(id);
  };
  const discard = () => {
    drop(current);
    setChecked(false);
    if (isNew) {
      setCurrent('');
      setRecord(false);
    }
  };
  const duplicate = () => {
    setDrafts({ ...drafts, [NEW]: { ...draft, name: `${draft.name} copy` } });
    open(NEW);
  };
  const remove = () => {
    setDeleting(false);
    drop(current);
    setCurrent('');
    setRecord(false);
    onDelete(current);
  };

  const q = query.trim().toLowerCase();
  const listed = rules.filter(
    (r) =>
      shown.includes(statusOf(r)) && (!q || `${r.name} ${entryOf(r.reference)?.name ?? ''}`.toLowerCase().includes(q)),
  );
  const unsaved = rules.filter((r) => drafts[r.id] && !same(drafts[r.id], settingsOf(r))).map((r) => r.id);
  const showAll = () => {
    setQuery('');
    setShown(statuses.map((s) => s.value));
  };

  const listEmpty = rules.length ? (
    <Empty size="s" role="status">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="search" />
        </EmptyMedia>
        <EmptyTitle>No Alerts Found</EmptyTitle>
        <EmptyDescription>
          {q ? `No name, formula or variable matches "${query.trim()}".` : 'No alert has the selected status.'}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="s" onClick={showAll}>
          {q ? 'Clear Search' : 'Clear Filter'}
        </Button>
      </EmptyContent>
    </Empty>
  ) : (
    <Empty size="s">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="bell" />
        </EmptyMedia>
        <EmptyTitle>No Alerts Yet</EmptyTitle>
        <EmptyDescription>Alerts you add will be listed here.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );

  return (
    <EditorPage
      navigation={navigation}
      header={<PageHeader title="Alerts" backTitle="Alert Station" onBack={onBack} />}
      search={
        <Input
          leadingIcon="search"
          placeholder="Search alerts"
          aria-label="Search alerts"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      }
      filters={<StatusFilter shown={shown} onChange={setShown} />}
      add={<IconButton icon="add-round" label="New Alert" variant="primary" onClick={() => open(NEW)} />}
      list={<AlertList rules={listed} current={current} unsaved={unsaved} onOpen={open} />}
      listEmpty={listed.length === 0 && listEmpty}
      listTitle="Alerts"
      recordId={current}
      recordEmpty={
        !rule &&
        !isNew && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon name="bell" size={24} />
              </EmptyMedia>
              <EmptyTitle>Nothing Selected</EmptyTitle>
              <EmptyDescription>Select an alert in the list to see its settings, or add a new one.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )
      }
      open={record}
      onBack={close}
      loading={loading}
      aside={(rule || isNew) && <PastNowCard draft={draft} object={object} onObject={setPreviewed} />}
      footer={
        <FloatingFooter
          count={!loading && (isNew || changes > 0) ? Math.max(changes, 1) : 0}
          countLabel={isNew ? 'Not saved' : counted(changes, 'change')}
          actions={[{ label: isNew ? 'Save Alert' : 'Save Changes', onClick: save }]}
          onClose={discard}
          closeLabel={isNew ? 'Discard Alert' : 'Discard Changes'}
          aria-label="Unsaved changes"
        />
      }
    >
      <SettingsCard
        title={rule?.name ?? 'New Alert'}
        controls={
          // Applies right away: it is not one of the changes to save.
          rule && <Switch title="Active" checked={rule.active} onChange={(e) => onSave({ ...rule, active: e.target.checked })} />
        }
        actions={
          rule && (
            <>
              <IconButton icon="copy" label="Duplicate Alert" variant="ghost" size="s" onClick={duplicate} />
              <IconButton icon="trash" label="Delete Alert" variant="ghost" size="s" onClick={() => setDeleting(true)} />
            </>
          )
        }
        draft={draft}
        onChange={change}
        problems={problems}
      />
      <ThresholdsCard draft={draft} onChange={change} problems={problems.thresholds} past={past.length} object={object} onObject={setPreviewed} />
      <ReviewInCard draft={draft} onChange={change} />
      <NotificationsCard draft={draft} onChange={change} problem={problems.people} />
      {rule && (
        <Container
          variant="modal"
          size="s"
          confirmation
          open={deleting}
          onClose={() => setDeleting(false)}
          aria-label="Delete Alert"
          header={<PanelHeader title="Delete Alert" />}
          footer={
            <ModalFooter
              onCancel={() => setDeleting(false)}
              actions={
                <Button variant="danger" onClick={remove}>
                  Delete Alert
                </Button>
              }
            />
          }
        >
          <p className="text-body-m text-on-surface">
            "{rule.name}" stops checking {counted(rule.objects.length, 'object')}, and its triggered alerts leave the Alert Station.
            This can't be undone.
          </p>
        </Container>
      )}
    </EditorPage>
  );
}
