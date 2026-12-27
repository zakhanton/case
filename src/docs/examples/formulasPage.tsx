// Example of the EditorPage template: the portal's Settings > Formulas & Variables page, working on the sample data in
// formulasVariables.ts. Built from library components only.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '../../components/Badge';
import { Button, IconButton } from '../../components/Button';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { ExpressionEditor } from '../../components/ExpressionEditor';
import { ContentsBadge } from '../../components/FilterBadge';
import { FloatingFooter, type FloatingFooterProps } from '../../components/Footer';
import { PageHeader, PopupHeader } from '../../components/Header';
import { Icon, type IconName } from '../../components/Icon';
import { Input, SelectInput, TextArea } from '../../components/Input';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupLabel,
  ItemMedia,
  ItemPin,
  ItemTitle,
  ItemTrigger,
} from '../../components/Item';
import { Label } from '../../components/Label';
import { Tabs, TabsList, TabsTrigger } from '../../components/Tabs';
import { Tooltip } from '../../components/Tooltip';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';
import { FloatingPopup } from '../../lib/floating';
import { EditorField, EditorFields, EditorPage, EditorValue } from '../../templates/EditorPage';
import { portfolioAssets } from './dashboard';
import {
  allTags,
  byName,
  draftProblems,
  emptyDraft,
  entityAggregations,
  entries as sampleEntries,
  expressionVariables,
  periodAggregations,
  renameReference,
  usageOf,
  usagePlaces,
  valueTypes,
  type Entry,
  type Formula,
  type FormulaDraft,
  type ValueType,
  type Variable,
} from './formulasVariables';
import { PortalNavigation } from './navigation';

const LIST_TITLE = 'Formulas & Variables';
/** Period the results in the expression editor are for. */
const RESULT_PERIOD = 'Nov 2026';
/** Names a place shows before "Show All". */
const USAGE_LIMIT = 5;

const kinds: Record<Entry['kind'], { label: string; icon: IconName }> = {
  formula: { label: 'Formula', icon: 'database-1' },
  variable: { label: 'Variable', icon: 'database' },
};

const draftFields: (keyof FormulaDraft)[] = ['name', 'reference', 'description', 'valueType', 'tags', 'expression'];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const toDraft = (f: Formula): FormulaDraft => Object.fromEntries(draftFields.map((k) => [k, f[k]])) as FormulaDraft;

// ---------------------------------------------------------------------------------------------------------------
// The list

/** In how many places an entry is used; the tooltip counts them by kind. Nothing while it is not used. */
function UsedInBadge({ entry, all }: { entry: Entry; all: Entry[] }) {
  const groups = usageOf(entry, all);
  const count = groups.reduce((n, g) => n + g.items.length, 0);
  if (!count) return null;
  return (
    <Tooltip
      portal
      title="Used In"
      content={
        <ul>
          {groups.map((g) => (
            <li key={g.place}>
              {usagePlaces[g.place].label}: {g.items.length}
            </li>
          ))}
        </ul>
      }
    >
      <span className="inline-flex" aria-label={`Used in: ${count}`}>
        <Badge variant="in-use-muted" size="xs" label={count} />
      </span>
    </Tooltip>
  );
}

/** The pinned entries, over the open one: a click opens it, a click on the open one closes it. The close button unpins. */
function PinnedTabs({
  ids,
  entries,
  current,
  onOpen,
  onClose,
  onRemove,
}: {
  ids: string[];
  entries: Entry[];
  current: string;
  onOpen: (id: string) => void;
  onClose: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <Tabs
      variant="line"
      deselectable
      value={ids.includes(current) ? current : ''}
      onValueChange={(id) => (id ? onOpen(id) : onClose())}
      className="flex-1"
    >
      <TabsList aria-label="Pinned">
        {ids.map((id) => {
          const entry = entries.find((e) => e.id === id);
          return (
            entry && (
              <TabsTrigger
                key={id}
                value={id}
                icon={kinds[entry.kind].icon}
                trailing={<IconButton icon="close-round" label={`Close ${entry.name}`} variant="ghost" size="s" onClick={() => onRemove(id)} />}
              >
                {entry.name}
              </TabsTrigger>
            )
          );
        })}
      </TabsList>
    </Tabs>
  );
}

/** What kind of entry it is, in the header of its first card. */
function KindBadges({ entry }: { entry: Entry }) {
  return (
    <div className="flex items-center gap-l">
      <Badge variant="secondary" interactive={false} leadingIcon={kinds[entry.kind].icon} label={kinds[entry.kind].label} />
      {entry.kind === 'variable' && <Badge variant="secondary" interactive={false} leadingIcon="lock" label="Predefined" />}
    </div>
  );
}

function EntryList({
  entries,
  all,
  current,
  unsaved,
  pinned,
  onPin,
  onOpen,
}: {
  entries: Entry[];
  /** Every formula and variable, listed or not: where the listed ones are used. */
  all: Entry[];
  current?: string;
  /** Ids of the formulas with unsaved changes. */
  unsaved: string[];
  /** Ids of the pinned entries. */
  pinned: string[];
  onPin: (id: string, on: boolean) => void;
  onOpen: (id: string) => void;
}) {
  return (
    <ItemGroup variant="double" aria-label={LIST_TITLE}>
      {entries.map((e) => (
        <Item
          key={e.id}
          selected={e.id === current}
          onClick={() => onOpen(e.id)}
        >
          <ItemTrigger aria-label={e.name} aria-current={e.id === current || undefined} />
          <ItemMedia>
            <Icon name={kinds[e.kind].icon} label={kinds[e.kind].label} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{e.name}</ItemTitle>
            <ItemDescription>{e.reference}</ItemDescription>
          </ItemContent>
          <ItemActions>
            {unsaved.includes(e.id) && <Badge variant="warning-muted" size="xs" label="Unsaved" />}
            <ItemPin pinned={pinned.includes(e.id)} onChange={(on) => onPin(e.id, on)} />
            <UsedInBadge entry={e} all={all} />
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Settings

/** The tags of a formula: a click on a tag removes it, Add Tag opens the list of all tags. */
function TagsField({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const [open, setOpen] = useState(false);
  // The list opens under the whole row, so it stays in place while tags come and go.
  const row = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  // On open, focus goes to the first tag.
  useEffect(() => {
    if (open) list.current?.querySelector('input')?.focus();
  }, [open]);
  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) button.current?.querySelector('button')?.focus();
  };
  return (
    <fieldset className="min-w-0">
      <Label as="legend" className="mb-s">
        Tags
      </Label>
      <div ref={row} className="flex min-h-height2 flex-wrap items-center gap-s">
        {value.map((tag) => (
          <Badge
            key={tag}
            variant="secondary"
            label={tag}
            trailingIcon="close-round"
            aria-label={`Remove tag ${tag}`}
            onClick={() => onChange(value.filter((t) => t !== tag))}
          />
        ))}
        <div ref={button} className="inline-flex">
          <Button
            size="s"
            leadingIcon="add-round"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => (open ? close(false) : setOpen(true))}
          >
            Add Tag
          </Button>
        </div>
        {open && (
          <FloatingPopup anchor={row} popupRef={list} flip onDismiss={(reason) => close(reason === 'escape')}>
            <Container variant="dropdown" size="s" role="dialog" aria-label="Tags" header={<PopupHeader title="Tags" />} className="max-w-full">
              <ItemGroup>
                {allTags.map((tag) => (
                  <Item key={tag} as="label" selected={value.includes(tag)}>
                    <ItemMedia>
                      <Checkbox
                        checked={value.includes(tag)}
                        onChange={(e) => onChange(e.target.checked ? [...value, tag] : value.filter((t) => t !== tag))}
                      />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{tag}</ItemTitle>
                    </ItemContent>
                  </Item>
                ))}
              </ItemGroup>
            </Container>
          </FloatingPopup>
        )}
      </div>
    </fieldset>
  );
}

function FormulaSettings({
  title,
  badges,
  draft,
  onChange,
  problems,
}: {
  /** Name of the formula as it is saved. */
  title: string;
  badges: ReactNode;
  draft: FormulaDraft;
  onChange: (change: Partial<FormulaDraft>) => void;
  problems: { name?: string; reference?: string };
}) {
  return (
    <Widget>
      <WidgetHeader title={title} controls={badges} />
      <WidgetBody>
        <EditorFields>
          <EditorField>
            <Input
              label="Name"
              placeholder="Net operating income"
              value={draft.name}
              error={problems.name}
              onChange={(e) => onChange({ name: e.target.value })}
            />
          </EditorField>
          <EditorField>
            <Input
              label="Reference"
              placeholder="operational.noi"
              value={draft.reference}
              error={problems.reference}
              spellCheck={false}
              autoCapitalize="off"
              onChange={(e) => onChange({ reference: e.target.value })}
            />
          </EditorField>
          <EditorField full>
            <TextArea
              label="Description"
              placeholder="What it measures and how to read it"
              value={draft.description}
              onChange={(e) => onChange({ description: e.target.value })}
            />
          </EditorField>
          <EditorField>
            <SelectInput
              label="Default Value Type"
              options={valueTypes}
              value={draft.valueType}
              onChange={(v) => onChange({ valueType: v as ValueType })}
            />
          </EditorField>
          <EditorField>
            <TagsField value={draft.tags} onChange={(tags) => onChange({ tags })} />
          </EditorField>
        </EditorFields>
      </WidgetBody>
    </Widget>
  );
}

function VariableSettings({ variable: v, badges }: { variable: Variable; badges: ReactNode }) {
  const period = periodAggregations[v.periodAggregation];
  const entity = entityAggregations[v.entityAggregation];
  return (
    <Widget>
      <WidgetHeader
        title={v.name}
        info="Variables are predefined, so their settings can't be changed. Widgets use them when you select the variable."
        controls={badges}
      />
      <WidgetBody>
        <EditorFields>
          <EditorValue label="Reference">{v.reference}</EditorValue>
          <EditorValue label="Default Value Type">{valueTypes.find((t) => t.value === v.valueType)?.label}</EditorValue>
          <EditorValue label="Description" full>
            {v.description}
          </EditorValue>
          <EditorValue label="Period Aggregation">
            {period.label}
          </EditorValue>
          <EditorValue label="Legal Entity Aggregation">
            {entity.label}
          </EditorValue>
          <EditorValue label="Tags" full>
            {v.tags.length ? (
              <div className="flex flex-wrap gap-s">
                {v.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" interactive={false} label={tag} />
                ))}
              </div>
            ) : (
              'No tags'
            )}
          </EditorValue>
        </EditorFields>
      </WidgetBody>
    </Widget>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Information: sources, used in

function Sources({ variable }: { variable: Variable }) {
  return (
    <Widget>
      <WidgetHeader title="Sources" />
      <WidgetBody flush>
        <div className="@container px-l pb-l">
          <ItemGroup aria-label="Sources" className="cq-sm:grid cq-sm:grid-cols-2 cq-sm:gap-x-l">
            {variable.sources.map((s) => (
              <Item key={s.product}>
                <ItemMedia>
                  <Icon name="link" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{s.product}</ItemTitle>
                </ItemContent>
                <ItemActions>
                  <ContentsBadge
                    icon="group-share"
                    label="Legal entities"
                    names={portfolioAssets.filter((a) => s.assets.includes(a.id)).flatMap((a) => a.entities)}
                  />
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </div>
      </WidgetBody>
    </Widget>
  );
}

function UsageGroup({ place, items, onOpen }: ReturnType<typeof usageOf>[number] & { onOpen: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const { label, icon } = usagePlaces[place];
  const shown = all ? items : items.slice(0, USAGE_LIMIT);
  return (
    <div className="break-inside-avoid pb-l">
      <ItemGroupLabel className="flex items-center gap-m">
        {label}
        <Badge counter size="xxs" label={items.length} />
      </ItemGroupLabel>
      <ItemGroup aria-label={label}>
        {shown.map((item) => (
          <Item key={item.name} as="button" onClick={() => item.id && onOpen(item.id)}>
            <ItemMedia>
              <Icon name={icon} />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{item.name}</ItemTitle>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
      {shown.length < items.length && (
        <Button variant="ghost" size="s" onClick={() => setAll(true)}>
          Show All {items.length}
        </Button>
      )}
    </div>
  );
}

function UsedIn({ entry, entries, onOpen }: { entry: Entry; entries: Entry[]; onOpen: (id: string) => void }) {
  const groups = usageOf(entry, entries);
  return (
    <Widget>
      <WidgetHeader title="Used In" />
      <WidgetBody flush>
        {groups.length ? (
          // Two columns while the card is wide enough; no group is split between them.
          <div className="@container px-l">
            <div className="gap-l cq-sm:columns-2">
              {groups.map((g) => (
                <UsageGroup key={g.place} {...g} onOpen={onOpen} />
              ))}
            </div>
          </div>
        ) : (
          <Empty size="s">
            <EmptyHeader>
              <EmptyTitle>Not Used Yet</EmptyTitle>
              <EmptyDescription>Formulas, dashboards and templates that use it will be listed here.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </WidgetBody>
    </Widget>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// The page

/** Id of the formula being added, while it is not saved. */
const NEW = 'new';

export interface FormulasPageProps {
  /** Id (reference) of the formula or variable open at first; `new` for a new formula, `''` for none. */
  defaultOpen?: string;
  /** Unsaved changes of that formula at first. */
  defaultChanges?: Partial<FormulaDraft>;
  /** Search text at first. */
  defaultQuery?: string;
  /** Ids of the entries pinned at first, in the order they were pinned. */
  defaultPinned?: string[];
  /** Narrow screens: start with the record open instead of the list. */
  defaultRecord?: boolean;
  loading?: boolean | 'record';
}

/**
 * Formulas & Variables, working: search the list, open entries, edit a formula and save or discard it, add a formula,
 * follow Used In to other formulas. Changes stay with their formula while people look at another one.
 */
export function FormulasPage({
  defaultOpen = 'operational.egi',
  defaultChanges,
  defaultQuery = '',
  defaultPinned = ['operational.noi', 'operational.egi', 'rentroll.gross_potential_rent'],
  defaultRecord = false,
  loading = false,
}: FormulasPageProps) {
  const [entries, setEntries] = useState(sampleEntries);
  const [current, setCurrent] = useState(defaultOpen);
  const [record, setRecord] = useState(defaultRecord);
  const [query, setQuery] = useState(defaultQuery);
  const [drafts, setDrafts] = useState<Record<string, FormulaDraft>>(() => {
    const saved = sampleEntries.find((e) => e.id === defaultOpen);
    if (!defaultChanges) return {};
    return { [defaultOpen]: { ...(saved?.kind === 'formula' ? toDraft(saved) : emptyDraft), ...defaultChanges } };
  });
  const [pinned, setPinned] = useState(defaultPinned);
  /** The record to go back to when a new formula is discarded. */
  const [previous, setPrevious] = useState('operational.egi');

  const isNew = current === NEW;
  const entry = entries.find((e) => e.id === current);
  const formula = entry?.kind === 'formula' ? entry : undefined;
  const draft = drafts[current] ?? (formula ? toDraft(formula) : emptyDraft);
  const saved = formula ? toDraft(formula) : emptyDraft;
  const changes = draftFields.filter((k) => !same(draft[k], saved[k])).length;
  const problems = draftProblems(draft, entries, formula?.id);
  const editing = isNew || !!formula;

  const open = (id: string) => {
    // Opened from Used In: the list shows it even when the search would not.
    const next = entries.find((e) => e.id === id);
    if (next && !matches(next)) setQuery('');
    if (id === NEW && !isNew) setPrevious(current);
    setCurrent(id);
    setRecord(true);
  };
  const pin = (id: string, on: boolean) => setPinned((p) => (on ? [...p, id] : p.filter((x) => x !== id)));
  /** Nothing open. Unsaved changes stay with their formula. */
  const close = () => {
    setCurrent('');
    setRecord(false);
  };
  const change = (part: Partial<FormulaDraft>) => setDrafts({ ...drafts, [current]: { ...draft, ...part } });
  const dropDraft = () => setDrafts(({ [current]: _, ...rest }) => rest);
  const save = () => {
    const id = isNew ? `formula-${entries.length + 1}` : current;
    const before = formula?.reference;
    // A new reference follows into every formula that uses the old one, unsaved changes included.
    const follow = <T extends { expression: string }>(f: T): T =>
      before && before !== draft.reference ? { ...f, expression: renameReference(f.expression, before, draft.reference) } : f;
    const next: Formula = isNew
      ? { ...draft, kind: 'formula', id, usage: {} }
      : { ...formula!, ...draft, result: draft.expression === formula!.expression ? formula!.result : undefined };
    const others = entries.filter((e) => e.id !== id).map((e) => (e.kind === 'formula' ? follow(e) : e));
    setEntries([...others, next].sort(byName));
    setDrafts(({ [current]: _, ...rest }) => Object.fromEntries(Object.entries(rest).map(([k, d]) => [k, follow(d)])));
    setCurrent(id);
  };
  const discard = () => {
    dropDraft();
    if (isNew) {
      setCurrent(previous);
      setRecord(false);
    }
  };

  const q = query.trim().toLowerCase();
  const matches = (e: Entry) => !q || e.name.toLowerCase().includes(q) || e.reference.includes(q);
  const listed = entries.filter(matches);
  const unsaved = entries.filter((e) => drafts[e.id] && e.kind === 'formula' && !same(drafts[e.id], toDraft(e))).map((e) => e.id);

  return (
    <EditorPage
      navigation={<PortalNavigation defaultSettings defaultPage="formulas" />}
      header={
        <PageHeader
          backTitle="Builders"
          title={LIST_TITLE}
        />
      }
      search={
        <Input
          leadingIcon="search"
          placeholder="Search by name or reference"
          aria-label="Search by name or reference"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      }
      filters={<IconButton icon="filter-alt-2" label="Filter" />}
      add={
        <IconButton icon="add-round" label="New Formula" variant="primary" onClick={() => open(NEW)} />
      }
      pinned={
        pinned.length > 0 && (
          <PinnedTabs
            ids={pinned}
            entries={entries}
            current={current}
            onOpen={open}
            onClose={close}
            onRemove={(id) => {
              pin(id, false);
              if (id === current) close();
            }}
          />
        )
      }
      list={
        <EntryList
          entries={listed}
          all={entries}
          current={current}
          unsaved={unsaved}
          pinned={pinned}
          onPin={pin}
          onOpen={open}
        />
      }
      listEmpty={
        listed.length === 0 && (
          <Empty size="s" role="status">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon name="search" />
              </EmptyMedia>
              <EmptyTitle>No Results Found</EmptyTitle>
              <EmptyDescription>No name or reference matches "{query}".</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button size="s" onClick={() => setQuery('')}>
                Clear Search
              </Button>
            </EmptyContent>
          </Empty>
        )
      }
      listTitle={LIST_TITLE}
      recordId={current}
      recordEmpty={
        !entry &&
        !isNew && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Icon name="database-1" />
              </EmptyMedia>
              <EmptyTitle>Nothing Selected</EmptyTitle>
              <EmptyDescription>Select a formula or variable in the list to see its settings.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )
      }
      open={record}
      onBack={close}
      loading={loading}
      aside={
        entry && (
          <>
            {entry.kind === 'variable' && <Sources variable={entry} />}
            <UsedIn entry={entry} entries={entries} onOpen={open} />
          </>
        )
      }
      footer={saveFooter({
        shown: editing && !loading && (isNew || changes > 0),
        isNew,
        changes,
        blocked: !!(problems.name || problems.reference || problems.expression),
        onSave: save,
        onDiscard: discard,
      })}
    >
      {editing && (
        <>
          <FormulaSettings
            title={formula?.name ?? 'New Formula'}
            badges={entry && <KindBadges entry={entry} />}
            draft={draft}
            onChange={change}
            // A new formula starts empty: its fields are not wrong yet, only not filled in.
            problems={{ name: isNew && !draft.name ? undefined : problems.name, reference: isNew && !draft.reference ? undefined : problems.reference }}
          />
          <Widget>
            <WidgetHeader title="Expression" />
            <WidgetBody>
              <ExpressionEditor
                value={draft.expression}
                onValueChange={(expression) => change({ expression })}
                variables={expressionVariables(entries, formula?.id)}
                placeholder="operational.egi - operational.opex"
                hint={formula?.result && draft.expression === formula.expression ? `${RESULT_PERIOD}: ${formula.result}` : undefined}
                rows={6}
                maxRows={10}
              />
            </WidgetBody>
          </Widget>
        </>
      )}
      {entry?.kind === 'variable' && <VariableSettings variable={entry} badges={<KindBadges entry={entry} />} />}
    </EditorPage>
  );
}

/** The floating footer while a formula has unsaved changes, or is new. */
function saveFooter({
  shown,
  isNew,
  changes,
  blocked,
  onSave,
  onDiscard,
}: {
  shown: boolean;
  isNew: boolean;
  changes: number;
  /** Something is missing or wrong: it can't be saved yet. */
  blocked: boolean;
  onSave: () => void;
  onDiscard: () => void;
}) {
  const props: FloatingFooterProps = {
    count: shown ? Math.max(changes, 1) : 0,
    countLabel: isNew ? 'Not saved' : `${changes} ${changes === 1 ? 'change' : 'changes'}`,
    actions: [{ label: isNew ? 'Save Formula' : 'Save Changes', onClick: onSave, disabled: blocked }],
    onClose: onDiscard,
    closeLabel: isNew ? 'Discard Formula' : 'Discard Changes',
    'aria-label': 'Unsaved changes',
  };
  return <FloatingFooter {...props} />;
}
