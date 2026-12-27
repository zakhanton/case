import { useState, type ReactNode } from 'react';
import { Badge } from '../../components/Badge';
import { Button, IconButton } from '../../components/Button';
import { Chart } from '../../components/Chart';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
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
import { MultiSelect, type MultiSelectOption } from '../../components/MultiSelect';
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
  alertFields,
  emptyAlert,
  entryOf,
  formatLimit,
  formatValue,
  hasProblems,
  kindIcon,
  levelOf,
  repeats,
  settingsOf,
  thresholdPhrase,
  thresholdText,
  unitsOf,
  worseSide,
  yearOf,
  type AlertRule,
  type AlertSettings,
  type Repeat,
} from './alerts';
import { chartFormat, keepFocus, LevelBadge, RECORD, thresholdLines, titleCase, usePopup } from './parts';

/** The objects of the portal as options of a field, in groups. */
const objectChoices: MultiSelectOption[] = objectKinds.flatMap((k) =>
  objectOptions.filter((o) => o.kind === k.value).map((o) => ({ value: o.id, label: o.label, icon: k.icon, group: k.label })),
);
const allOf = Object.fromEntries(objectKinds.map((k) => [k.label, k.allLabel ?? `All ${k.label.toLowerCase()}`]));

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The objects past a threshold now, the most serious first. */
const pastNow = (alert: AlertSettings) =>
  alert.objects
    .flatMap((id) => {
      const level = entryOf(alert.reference) && levelOf(alert, id);
      const object = objectOptions.find((o) => o.id === id);
      return level && object ? [{ id, object, level, value: yearOf(alert.reference, [id])[11] }] : [];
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

/** "2 critical, 3 warnings". */
const levelCounts = (alert: AlertSettings) => {
  const past = pastNow(alert);
  const critical = past.filter((o) => o.level === 'critical').length;
  const warning = past.length - critical;
  return { critical, warning, text: [critical && `${critical} critical`, warning && counted(warning, 'warning')].filter(Boolean).join(', ') };
};

/** How many objects are past the most serious threshold, with its name; the tooltip has both levels. */
function TriggeredCount({ alert }: { alert: AlertRule }) {
  const { critical, warning, text } = levelCounts(alert);
  if (!text) return null;
  return (
    <Tooltip portal title="Triggered Now" content={text}>
      <span className="inline-flex">
        <Badge
          size="xs"
          variant={critical ? 'danger-muted' : 'warning-muted'}
          label={critical ? `${critical} critical` : counted(warning, 'warning')}
        />
      </span>
    </Tooltip>
  );
}

/** The alerts by name. New ones that are not saved yet come first, so nobody loses sight of them. */
function AlertList({
  rules,
  added,
  current,
  unsaved,
  onOpen,
}: {
  rules: AlertRule[];
  /** Alerts people are adding, not saved yet. */
  added: { id: string; draft: AlertSettings }[];
  current: string;
  unsaved: string[];
  onOpen: (id: string) => void;
}) {
  const limits = (a: AlertSettings) =>
    a.thresholds
      .filter((t) => thresholdNumber(t.value) !== undefined)
      .map((t, i) => (i ? thresholdPhrase : thresholdText)(entryOf(a.reference), t))
      .join(', ');
  const unsavedBadge = <Badge variant="warning-muted" size="xs" label="Unsaved" />;
  const item = (id: string, name: string, state: string, alert: AlertSettings, badges: ReactNode) => {
    const entry = entryOf(alert.reference);
    return (
      <Item key={id} selected={id === current} onClick={() => onOpen(id)}>
        {/* The state is part of the name: the badges are next to the button, not in it. */}
        <ItemTrigger aria-label={state ? `${name}, ${state}` : name} aria-current={id === current || undefined} />
        <ItemMedia>
          <Icon name={entry ? kindIcon[entry.kind] : 'bell'} />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>{name}</ItemTitle>
          <ItemDescription>{limits(alert) || 'No thresholds yet'}</ItemDescription>
        </ItemContent>
        <ItemActions>{badges}</ItemActions>
      </Item>
    );
  };
  return (
    <ItemGroup variant="double" aria-label="Alerts">
      {added.map(({ id, draft }) => item(id, draft.name.trim() || 'New alert', 'unsaved', draft, unsavedBadge))}
      {rules.map((r) => {
        const changed = unsaved.includes(r.id);
        return item(
          r.id,
          r.name,
          [changed && 'unsaved', r.active ? levelCounts(r).text : 'paused'].filter(Boolean).join(', '),
          r,
          <>
            {changed && unsavedBadge}
            {r.active ? <TriggeredCount alert={r} /> : <Badge variant="secondary" size="xs" interactive={false} label="Paused" />}
          </>,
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
  problems: { reference?: string; name?: string; objects?: string };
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
            <MultiSelect
              label="Objects"
              addLabel="Add Object"
              search="Search objects"
              options={objectChoices}
              allLabels={allOf}
              limit={5}
              value={draft.objects}
              onChange={(objects) => onChange({ objects })}
              error={problems.objects}
            />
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
  /** Object whose values the chart shows; none while the alert has no objects. */
  object?: string;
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
        {entry && object && (
          <div className="flex flex-col gap-l">
            <div className="flex flex-wrap items-end justify-between gap-l">
              <div className="flex min-w-0 flex-col gap-xs">
                <h4 className="text-body-m font-medium text-on-surface">{titleCase(entry.name)}, Last 12 Months</h4>
                {/* The card with the list may be far below. */}
                <p className="text-body-s text-on-surface-muted">
                  {past} of {counted(draft.objects.length, 'object')} past a threshold now
                </p>
              </div>
              <SelectInput
                label="Object"
                search="Search objects"
                options={objectChoices.filter((o) => draft.objects.includes(o.value))}
                value={object}
                onChange={onObject}
                className="w-width15 max-w-full"
              />
            </div>
            <Chart
              type="area"
              size="s"
              data={chartRows(entry.id, [object])}
              category="month"
              series={[{ key: 'value', name: entry.name }]}
              format={chartFormat(entry)}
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
        info="Dashboards people can open the alert in, from the Inbox, the Alert Station and the summary email. The list has the dashboards that show this formula or variable."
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
      <WidgetHeader
        title="Notifications"
        info="People get the alert in the Inbox. Clients get a summary email on a schedule, only about the objects of their own fund."
      />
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
              label="Summary Email to Clients"
              addLabel="Add Contact"
              options={clientContacts}
              value={draft.clients}
              onChange={(clients) => onChange({ clients })}
            />
          </EditorField>
          <EditorField full>
            <RadioGroup label="How Often in the Inbox" value={draft.repeat} onChange={(repeat) => onChange({ repeat: repeat as Repeat })}>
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
function PastNowCard({ draft, object, onObject }: { draft: AlertSettings; object?: string; onObject: (id: string) => void }) {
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
  /** Unsaved changes by alert id, of new alerts too. Kept outside the page, so they are still there when people come back. */
  drafts: Record<string, AlertSettings>;
  onDrafts: (update: (drafts: Record<string, AlertSettings>) => Record<string, AlertSettings>) => void;
  /** Id of the alert open at first; an id without an alert starts a new one. Default: the first of the list. */
  defaultOpen?: string;
  /** Gives the id of one more alert. */
  newId: () => string;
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
  drafts,
  onDrafts,
  defaultOpen,
  newId,
  defaultChecked = false,
  defaultQuery = '',
  defaultDeleting = false,
  onSave,
  onDelete,
  onBack,
  loading,
}: AlertEditorProps) {
  const [current, setCurrent] = useState(defaultOpen ?? rules[0]?.id ?? '');
  // An alert picked before the page opened is what people came for, also on a phone. Else a phone starts with the list.
  const [record, setRecord] = useState(!!defaultOpen);
  const [query, setQuery] = useState(defaultQuery);
  const [shown, setShown] = useState<Status[]>(statuses.map((s) => s.value));
  /** People tried to save: everything that is missing shows. */
  const [checked, setChecked] = useState(defaultChecked);
  const [deleting, setDeleting] = useState(defaultDeleting);
  const [previewed, setPreviewed] = useState<string>();

  const rule = rules.find((r) => r.id === current);
  const isNew = !!current && !rule;
  const saved = rule ? settingsOf(rule) : emptyAlert();
  const draft = drafts[current] ?? saved;
  const changes = alertFields.filter((f) => !same(draft[f], saved[f])).length;
  const all = alertProblems(draft);
  const blocked = hasProblems(all);
  // Before people try to save, only a value they typed can be wrong; empty fields are not filled in yet.
  const problems: Partial<typeof all> & Pick<typeof all, 'thresholds'> = checked
    ? all
    : {
        thresholds: Object.fromEntries(
          Object.entries(thresholdProblems(draft.thresholds, (v) => formatLimit(entryOf(draft.reference), v))).filter(
            ([id]) => draft.thresholds.find((t) => t.id === id)?.value,
          ),
        ),
      };

  const past = entryOf(draft.reference) ? pastNow(draft) : [];
  // The chart starts with the object that needs attention most.
  const object = previewed && draft.objects.includes(previewed) ? previewed : (past[0]?.id ?? draft.objects[0]);

  // On a phone the alert takes the place of the list, and the focus goes along.
  const showRecord = () => {
    keepFocus(...RECORD);
    setRecord(true);
  };
  const open = (id: string) => {
    if (id !== current) {
      setCurrent(id);
      setChecked(false);
      setPreviewed(undefined);
    }
    showRecord();
  };
  const change = (part: Partial<AlertSettings>) => onDrafts((d) => ({ ...d, [current]: { ...draft, ...part } }));
  const drop = (id: string) => onDrafts(({ [id]: _, ...rest }) => rest);
  const add = () => {
    // An empty new alert is already open.
    if (isNew && !drafts[current]) return showRecord();
    open(newId());
  };
  /** The alert is gone: the next one in the list takes its place. On a phone people are back at the list. */
  const leave = () => {
    keepFocus('[data-slot="editor-page-list"] [aria-current="true"]', ...RECORD);
    drop(current);
    setCurrent(rules.find((r) => r.id !== current)?.id ?? '');
    setChecked(false);
    setPreviewed(undefined);
    setRecord(false);
  };
  const save = () => {
    if (blocked) {
      const root = document.activeElement?.closest('[data-slot="app-shell"]') ?? document;
      setChecked(true);
      // The first field to fix gets the focus.
      requestAnimationFrame(() => {
        const field = root.querySelector<HTMLElement>('[data-slot="editor-page-record"] [aria-invalid="true"]');
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: 'center' });
      });
      return;
    }
    keepFocus(...RECORD);
    onSave({ ...draft, name: draft.name.trim(), id: current, active: rule?.active ?? true });
    drop(current);
    setChecked(false);
  };
  const discard = () => {
    if (isNew) return leave();
    keepFocus(...RECORD);
    drop(current);
    setChecked(false);
  };
  const duplicate = () => {
    const id = newId();
    onDrafts((d) => ({ ...d, [id]: { ...draft, name: `${draft.name} copy` } }));
    open(id);
  };
  const remove = () => {
    setDeleting(false);
    leave();
    onDelete(current);
  };

  const q = query.trim().toLowerCase();
  const listed = rules.filter(
    (r) =>
      shown.includes(statusOf(r)) && (!q || `${r.name} ${entryOf(r.reference)?.name ?? ''}`.toLowerCase().includes(q)),
  );
  const unsaved = rules.filter((r) => drafts[r.id] && !same(drafts[r.id], settingsOf(r))).map((r) => r.id);
  const added = [...new Set([...Object.keys(drafts), ...(isNew ? [current] : [])])]
    .filter((id) => !rules.some((r) => r.id === id))
    .map((id) => ({ id, draft: drafts[id] ?? emptyAlert() }));
  const showAll = () => {
    keepFocus('[data-slot="editor-page-list"] [data-slot="item-trigger"]');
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
      add={<IconButton icon="add-round" label="New Alert" variant="primary" onClick={add} />}
      list={<AlertList rules={listed} added={added} current={current} unsaved={unsaved} onOpen={open} />}
      listEmpty={listed.length + added.length === 0 && listEmpty}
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
              <EmptyDescription>Add an alert to choose what it watches and who hears about it.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )
      }
      open={record}
      onBack={() => setRecord(false)}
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
