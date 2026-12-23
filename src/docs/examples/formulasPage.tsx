// Example of the EditorPage template: the portal's Settings > Formulas & Variables page, working on the sample data in
// formulasVariables.ts. Built from library components only.
import { Fragment, useEffect, useRef, useState } from 'react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Checkbox } from '../../components/Checkbox';
import { Container } from '../../components/Container';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../../components/Empty';
import { ExpressionEditor } from '../../components/ExpressionEditor';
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
  ItemSeparator,
  ItemTitle,
} from '../../components/Item';
import { Label } from '../../components/Label';
import { Switch } from '../../components/Switch';
import { TabsTrigger } from '../../components/Tabs';
import { Widget, WidgetBody, WidgetHeader } from '../../components/Widget';
import { FloatingPopup } from '../../lib/floating';
import { EditorField, EditorFields, EditorPage, EditorValue } from '../../templates/EditorPage';
import {
  allTags,
  byName,
  draftProblems,
  emptyDraft,
  entityAggregations,
  entries as sampleEntries,
  expressionVariables,
  formulasUsing,
  periodAggregations,
  renameReference,
  usagePlaces,
  valueTypes,
  type Entry,
  type Formula,
  type FormulaDraft,
  type UsagePlace,
  type ValueType,
  type Variable,
} from './formulasVariables';
import { filterButton } from './lists';
import { PortalNavigation } from './navigation';

const LIST_TITLE = 'Formulas & Variables';
/** Period the results in the expression editor are for. */
const RESULT_PERIOD = 'Nov 2026';
/** Names a place shows before "Show All". */
const USAGE_LIMIT = 5;

type Kind = Entry['kind'];
/** The two kinds, in the order of their tabs. `plural`: their tab, and their group in search results. */
const kinds: Record<Kind, { label: string; plural: string; icon: IconName }> = {
  formula: { label: 'Formula', plural: 'Formulas', icon: 'database-1' },
  variable: { label: 'Variable', plural: 'Variables', icon: 'database' },
};
const kindOrder: Kind[] = ['formula', 'variable'];

const draftFields: (keyof FormulaDraft)[] = ['name', 'reference', 'description', 'valueType', 'tags', 'expression'];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const toDraft = (f: Formula): FormulaDraft => Object.fromEntries(draftFields.map((k) => [k, f[k]])) as FormulaDraft;

// ---------------------------------------------------------------------------------------------------------------
// The list

function EntryList({
  label,
  entries,
  current,
  unsaved,
  onOpen,
}: {
  /** Name of the list, for screen readers. */
  label: string;
  entries: Entry[];
  current?: string;
  /** Ids of the formulas with unsaved changes. */
  unsaved: string[];
  onOpen: (id: string) => void;
}) {
  return (
    <ItemGroup variant="double" aria-label={label}>
      {entries.map((e) => (
        <Item
          key={e.id}
          as="button"
          selected={e.id === current}
          aria-current={e.id === current || undefined}
          onClick={() => onOpen(e.id)}
        >
          <ItemMedia variant="icon">
            <Icon name={kinds[e.kind].icon} label={kinds[e.kind].label} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{e.name}</ItemTitle>
            <ItemDescription className="font-mono">{e.reference}</ItemDescription>
          </ItemContent>
          {unsaved.includes(e.id) && (
            <ItemActions>
              <Badge variant="warning-muted" size="xs" label="Unsaved" />
            </ItemActions>
          )}
        </Item>
      ))}
    </ItemGroup>
  );
}

/** What the search found in both tabs: a group per kind, `first` (the open tab's) on top. */
function SearchResults({ first, entries, ...rest }: { first: Kind } & Omit<Parameters<typeof EntryList>[0], 'label'>) {
  const groups = [first, ...kindOrder.filter((k) => k !== first)]
    .map((kind) => ({ kind, items: entries.filter((e) => e.kind === kind) }))
    .filter((g) => g.items.length > 0);
  return groups.map(({ kind, items }, i) => (
    <Fragment key={kind}>
      {i > 0 && <ItemSeparator />}
      <ItemGroupLabel className="flex items-center gap-m">
        {kinds[kind].plural}
        <Badge counter size="xxs" label={items.length} />
      </ItemGroupLabel>
      <EntryList label={kinds[kind].plural} entries={items} {...rest} />
    </Fragment>
  ));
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
  draft,
  onChange,
  problems,
  library,
  onLibraryChange,
}: {
  draft: FormulaDraft;
  onChange: (change: Partial<FormulaDraft>) => void;
  problems: { name?: string; reference?: string };
  library: boolean;
  onLibraryChange: (on: boolean) => void;
}) {
  return (
    <Widget>
      <WidgetHeader
        title="Settings"
        controls={<Switch title="sRE Library" checked={library} onChange={(e) => onLibraryChange(e.target.checked)} />}
      />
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
              label="Default value type"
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

function VariableSettings({ variable: v }: { variable: Variable }) {
  const period = periodAggregations[v.periodAggregation];
  const entity = entityAggregations[v.entityAggregation];
  return (
    <Widget>
      <WidgetHeader
        title="Settings"
        info="Variables are predefined, so their settings can't be changed. Widgets use them when you select the variable."
        controls={<Switch title="sRE Library" checked={v.library} disabled />}
      />
      <WidgetBody>
        <EditorFields>
          <EditorValue label="Reference">
            <span className="font-mono">{v.reference}</span>
          </EditorValue>
          <EditorValue label="Default value type">{valueTypes.find((t) => t.value === v.valueType)?.label}</EditorValue>
          <EditorValue label="Description" full>
            {v.description}
          </EditorValue>
          <EditorValue label="Period aggregation" description={period.description}>
            {period.label}
          </EditorValue>
          <EditorValue label="Legal entity aggregation" description={entity.description}>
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
          <ItemGroup variant="double" aria-label="Sources" className="cq-sm:grid cq-sm:grid-cols-2 cq-sm:gap-x-l">
            {variable.sources.map((s) => (
              <Item key={s.product}>
                <ItemMedia variant="icon">
                  <Icon name="link" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{s.product}</ItemTitle>
                  <ItemDescription>
                    {s.report} · {s.assets} {s.assets === 1 ? 'asset' : 'assets'}
                  </ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </div>
      </WidgetBody>
    </Widget>
  );
}

function UsageGroup({ place, items }: { place: UsagePlace; items: { name: string; onOpen?: () => void }[] }) {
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
          <Item key={item.name} as="button" onClick={item.onOpen}>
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
  const groups = (Object.keys(usagePlaces) as UsagePlace[])
    .map((place) => ({
      place,
      items:
        place === 'formulas'
          ? formulasUsing(entry, entries).map((f) => ({ name: f.name, onOpen: () => onOpen(f.id) }))
          : (entry.usage[place] ?? []).map((name) => ({ name })),
    }))
    .filter((g) => g.items.length > 0);
  return (
    <Widget>
      <WidgetHeader title="Used In" />
      <WidgetBody flush>
        {groups.length ? (
          // Two columns while the card is wide enough; no group is split between them.
          <div className="@container px-l">
            <div className="gap-l cq-sm:columns-2">
              {groups.map((g) => (
                <UsageGroup key={g.place} {...g} />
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
  /** Id (reference) of the formula or variable open at first; `new` for a new formula. */
  defaultOpen?: string;
  /** Unsaved changes of that formula at first. */
  defaultChanges?: Partial<FormulaDraft>;
  /** Search text at first. */
  defaultQuery?: string;
  /** Narrow screens: start with the record open instead of the list. */
  defaultRecord?: boolean;
  loading?: boolean | 'record';
}

/**
 * Formulas & Variables, working: switch tabs, search both at once, open entries, edit a formula and save or discard it, add a formula,
 * follow Used In to other formulas. Changes stay with their formula while people look at another one.
 */
export function FormulasPage({
  defaultOpen = 'operational.egi',
  defaultChanges,
  defaultQuery = '',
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
  const [newInLibrary, setNewInLibrary] = useState(false);
  const [tab, setTab] = useState<Kind>(() => sampleEntries.find((e) => e.id === defaultOpen)?.kind ?? 'formula');
  /** Kind of the record picked from search results: its tab opens once the search is cleared. */
  const [picked, setPicked] = useState<Kind>();
  /** What to go back to when a new formula is discarded. */
  const [previous, setPrevious] = useState<{ id: string; tab: Kind }>({ id: 'operational.egi', tab: 'formula' });

  const isNew = current === NEW;
  const entry = entries.find((e) => e.id === current);
  const formula = entry?.kind === 'formula' ? entry : undefined;
  const draft = drafts[current] ?? (formula ? toDraft(formula) : emptyDraft);
  const saved = formula ? toDraft(formula) : emptyDraft;
  const changes = draftFields.filter((k) => !same(draft[k], saved[k])).length;
  const problems = draftProblems(draft, entries, formula?.id);
  const editing = isNew || !!formula;

  const openTab = (kind: Kind) => {
    setTab(kind);
    setPicked(undefined);
  };
  const search = (text: string) => {
    setQuery(text);
    if (!text.trim() && picked) openTab(picked);
  };
  /** From the list. Search results keep their order: the tab follows when the search is cleared. */
  const pick = (id: string) => {
    if (q) setPicked(entries.find((e) => e.id === id)?.kind);
    setCurrent(id);
    setRecord(true);
  };
  /** From anywhere else (Used In, New Formula): the list shows it, whatever its tab and search were. */
  const open = (id: string) => {
    const next = entries.find((e) => e.id === id);
    if (next && !matches(next)) setQuery('');
    if (id === NEW && !isNew) setPrevious({ id: current, tab });
    openTab(next?.kind ?? 'formula');
    setCurrent(id);
    setRecord(true);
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
      ? { ...draft, kind: 'formula', id, library: newInLibrary, usage: {} }
      : { ...formula!, ...draft, result: draft.expression === formula!.expression ? formula!.result : undefined };
    const others = entries.filter((e) => e.id !== id).map((e) => (e.kind === 'formula' ? follow(e) : e));
    setEntries([...others, next].sort(byName));
    setDrafts(({ [current]: _, ...rest }) => Object.fromEntries(Object.entries(rest).map(([k, d]) => [k, follow(d)])));
    setNewInLibrary(false);
    setCurrent(id);
  };
  const discard = () => {
    dropDraft();
    if (isNew) {
      setNewInLibrary(false);
      setCurrent(previous.id);
      openTab(previous.tab);
      setRecord(false);
    }
  };

  const q = query.trim().toLowerCase();
  const matches = (e: Entry) => !q || e.name.toLowerCase().includes(q) || e.reference.includes(q);
  // The search looks in both tabs at once; without one the list is the open tab's.
  const listed = entries.filter((e) => (q ? matches(e) : e.kind === tab));
  const unsaved = entries.filter((e) => drafts[e.id] && e.kind === 'formula' && !same(drafts[e.id], toDraft(e))).map((e) => e.id);

  return (
    <EditorPage
      navigation={<PortalNavigation defaultSettings defaultPage="formulas" />}
      header={
        <PageHeader
          backTitle="Builders"
          title={LIST_TITLE}
          actions={
            <Button variant="primary" leadingIcon="add-round" onClick={() => open(NEW)}>
              New Formula
            </Button>
          }
        />
      }
      search={
        <Input
          leadingIcon="search"
          placeholder="Search by name or reference"
          aria-label="Search by name or reference"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      }
      filters={filterButton}
      tabs={kindOrder.map((kind) => (
        <TabsTrigger key={kind} value={kind}>
          {kinds[kind].plural}
        </TabsTrigger>
      ))}
      tab={tab}
      onTabChange={(next) => openTab(next as Kind)}
      list={
        q ? (
          <SearchResults first={tab} entries={listed} current={current} unsaved={unsaved} onOpen={pick} />
        ) : (
          <EntryList label={kinds[tab].plural} entries={listed} current={current} unsaved={unsaved} onOpen={pick} />
        )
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
              <Button size="s" onClick={() => search('')}>
                Clear Search
              </Button>
            </EmptyContent>
          </Empty>
        )
      }
      listTitle={LIST_TITLE}
      recordId={current}
      title={isNew ? 'New Formula' : (entry?.name ?? '')}
      badges={
        entry && (
          <>
            <Badge variant="secondary" interactive={false} leadingIcon={kinds[entry.kind].icon} label={kinds[entry.kind].label} />
            {entry.kind === 'variable' && <Badge variant="secondary" interactive={false} leadingIcon="lock" label="Predefined" />}
          </>
        )
      }
      open={record}
      onBack={() => setRecord(false)}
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
            draft={draft}
            onChange={change}
            // A new formula starts empty: its fields are not wrong yet, only not filled in.
            problems={{ name: isNew && !draft.name ? undefined : problems.name, reference: isNew && !draft.reference ? undefined : problems.reference }}
            library={formula ? formula.library : newInLibrary}
            onLibraryChange={(on) =>
              formula ? setEntries(entries.map((e) => (e.id === current ? { ...e, library: on } : e))) : setNewInLibrary(on)
            }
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
      {entry?.kind === 'variable' && <VariableSettings variable={entry} />}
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
