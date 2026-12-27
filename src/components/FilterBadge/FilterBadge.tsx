import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { FloatingPopup } from '../../lib/floating';
import { Badge } from '../Badge';
import { Checkbox } from '../Checkbox';
import { Container } from '../Container';
import { FavoriteButton } from '../Button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '../Empty';
import { FloatingFooter } from '../Footer';
import { PopupHeader } from '../Header';
import { Icon, type IconName } from '../Icon';
import { Input } from '../Input';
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
  ItemTrigger,
} from '../Item';
import { Switch } from '../Switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../Tabs';
import { Tooltip } from '../Tooltip';

/** One option of a filter: an asset, a legal entity. */
export interface FilterOption {
  id: string;
  /** Name in the list and on the badge while it is the only one selected. */
  label: string;
  /** Second line in the list ("Multifamily · Dallas, TX"). When any option has one, the list uses `double` items. */
  description?: string;
  /** Group heading the option is listed under (legal entities by asset), without `kinds`. Shown only when there is more than one group. */
  group?: string;
  /** Kind of the option (`FilterKind` `value`), when the filter has `kinds`. */
  kind?: string;
  /**
   * What the option contains, a count badge at the right for each, with the names in its tooltip: an asset's legal
   * entities, a fund's assets, a segment's assets and funds.
   */
  contents?: FilterContents[];
}

/** Things of one type an option contains. */
export interface FilterContents {
  icon: IconName;
  /** What they are, plural, for the badge's accessible name: "Legal entities". */
  label: string;
  names: string[];
}

/** One kind of options in a filter over several kinds: assets, funds, segments. */
export interface FilterKind {
  value: string;
  /** Plural, Title Case: "Funds". Names the tab and what the badge counts ("2 funds"). */
  label: string;
  /** Icon of the tab, of every item of this kind, and of the badge while only this kind is selected. */
  icon: IconName;
  /** Text of the "select all" item in the kind's tab, and of the badge while all of them are selected: "All funds". */
  allLabel?: string;
}

/**
 * `single`: one option at a time; picking one closes the dropdown.
 * `multiple`: any number of options, each with a checkbox; at least one stays selected. Changes wait for Apply in the
 * dropdown's floating footer.
 * `switchable`: both, with a "Select multiple" switch in the dropdown header; it starts in `multiple` when more
 * than one option is selected.
 */
export type FilterSelection = 'single' | 'multiple' | 'switchable';
export const filterSelections: FilterSelection[] = ['single', 'multiple', 'switchable'];

/**
 * `name`: what is selected: one option's name, `allLabel`, or how many ("3 assets").
 * `count`: how many of the available options are selected, all of them included ("2 of 2", "1 of 2"). A single
 * available option still shows its name.
 */
export type FilterBadgeText = 'name' | 'count';
export const filterBadgeTexts: FilterBadgeText[] = ['name', 'count'];

export interface FilterBadgeProps {
  /** What it filters, plural, Title Case: "Assets", "Legal Entities". The dropdown title and the accessible name. */
  label: string;
  /**
   * Leading icon of the badge, by name from the Icons tab: `group-share` for legal entities. With `kinds`, the icon
   * while several kinds are selected: `3d-box` for objects.
   */
  icon?: IconName;
  /** The options, in list order. With `kinds` the list sorts them: favorites, then by kind, each alphabetically. */
  options: FilterOption[];
  /**
   * Kinds of options, in list order, for a filter over several of them (objects: assets, funds, segments). Adds a tab bar under the
   * search: "All", an icon tab per kind and, with `onFavoritesChange`, a favorites tab. Items get their kind's icon.
   */
  kinds?: FilterKind[];
  /** Ids of the favorite options, with `kinds`. */
  favorites?: string[];
  /** Called when people add or remove a favorite. Shows a favorite toggle on every item, and the favorites tab. */
  onFavoritesChange?: (favorites: string[]) => void;
  /** Ids of the selected options. Never empty while there are options. */
  value: string[];
  /** Called with the new selection: on a pick in `single`, on Apply in `multiple`. */
  onChange: (value: string[]) => void;
  /**
   * Shows a "Save as Filter" action after Apply in the floating footer, to save the checked options as a saved filter
   * (`ObjectFilters`). Called with their ids; nothing is applied. For objects. With a save action the footer stays
   * while 2 or more options are checked, changed or not, and the dropdown is size `xl`.
   */
  onSaveAsFilter?: (value: string[]) => void;
  /** Shows a "Save as Segment" action last in the footer, to save the checked options as a segment. For objects. */
  onSaveAsSegment?: (value: string[]) => void;
  /** `single`, `multiple` (default) or `switchable` (both, with a switch in the dropdown header). */
  selection?: FilterSelection;
  /** What the badge shows: `name` (default; assets) or `count`, selected of available: "2 of 2" (legal entities). */
  badgeText?: FilterBadgeText;
  /** Text of the "select all" item, sentence case: "All assets". With `badgeText="name"` also the badge text while every option is selected. */
  allLabel?: string;
  /** Badge text for several selected options with `badgeText="name"`. Default: the count and `label` in lower case ("3 assets"). */
  countLabel?: (count: number) => string;
  /** Search field over the list. Default: on when there are more than 8 options. */
  search?: boolean;
  /** The badge edge the dropdown lines up with: `start` (default) or `end`. */
  align?: 'start' | 'end';
  /** Start with the dropdown open. For previews. */
  defaultOpen?: boolean;
  /** Start with these options checked but not applied yet (`multiple`, with `defaultOpen`). For previews. */
  defaultDraft?: string[];
  disabled?: boolean;
  className?: string;
}

const ALL_TAB = 'all';
const FAVORITES_TAB = 'favorites';

/** What an option contains: a count badge whose tooltip lists the names. */
export function ContentsBadge({ icon, label, names }: FilterContents) {
  return (
    <Tooltip
      portal
      content={
        <ul>
          {names.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      }
    >
      <span className="inline-flex" aria-label={`${label}: ${names.length}`}>
        <Badge variant="secondary" size="xs" interactive={false} leadingIcon={icon} label={names.length} />
      </span>
    </Tooltip>
  );
}

/**
 * A page header filter: a size `s` `outline` `Badge` showing what is selected (one name, "3 assets", "All assets",
 * or "2 of 2") that opens a dropdown of the options as `Item`s, for one or several of them. Dashboards filter by
 * objects (assets, funds, segments) and legal entities with it.
 */
export function FilterBadge({
  label,
  icon,
  options,
  kinds,
  favorites = [],
  onFavoritesChange,
  value,
  onChange,
  onSaveAsFilter,
  onSaveAsSegment,
  selection = 'multiple',
  badgeText = 'name',
  allLabel,
  countLabel,
  search,
  align = 'start',
  defaultOpen = false,
  defaultDraft,
  disabled = false,
  className,
}: FilterBadgeProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [several, setSeveral] = useState(value.length > 1);
  // Checked in `multiple` but not applied yet; `null` while nothing was changed.
  const [draft, setDraft] = useState<string[] | null>(defaultDraft ?? null);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState(ALL_TAB);
  // The favorites listed first: as they were when the list opened, so an item does not jump away when starred.
  const [pinned, setPinned] = useState(favorites);
  const root = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const searchId = useId();

  const multiple = selection === 'multiple' || (selection === 'switchable' && several);
  const selected = options.filter((o) => value.includes(o.id));
  // What the list shows: the draft in `multiple`, the applied selection otherwise. The badge always shows the applied one.
  const checked = multiple && draft ? options.filter((o) => draft.includes(o.id)) : selected;
  const changed = checked.length !== selected.length || checked.some((o) => !value.includes(o.id));
  // The kind of everything selected, when it is all of one kind.
  const selectedKind = kinds?.find((k) => selected.length > 0 && selected.every((o) => o.kind === k.value));
  const selectedText = () => {
    if (badgeText === 'count' && options.length > 1) return `${selected.length} of ${options.length}`;
    if (selected.length === 1) return selected[0].label;
    if (selectedKind) {
      const count = options.filter((o) => o.kind === selectedKind.value).length;
      return selected.length === count && selectedKind.allLabel
        ? selectedKind.allLabel
        : `${selected.length} ${selectedKind.label.toLowerCase()}`;
    }
    if (options.length > 1 && selected.length === options.length && allLabel) return allLabel;
    return countLabel?.(selected.length) ?? `${selected.length} ${label.toLowerCase()}`;
  };
  const text = selectedText();
  const searchable = search ?? options.length > 8;
  const variant = options.some((o) => o.description) ? 'double' : 'single';

  const show = () => {
    if (selected.length > 1) setSeveral(true);
    setPinned(favorites);
    setOpen(true);
  };
  // Closing without Apply drops the changes.
  const close = (refocus: boolean) => {
    setOpen(false);
    setDraft(null);
    setQuery('');
    setTab(ALL_TAB);
    if (refocus) root.current?.querySelector('button')?.focus();
  };

  const focusList = () => {
    const el = popup.current;
    const item = el?.querySelector('[data-selected]') ?? el?.querySelector('[data-slot="item"]');
    const target =
      el?.querySelector<HTMLElement>('[data-slot="filter-search"] input') ??
      item?.querySelector<HTMLElement>('input, [data-slot="item-trigger"]');
    target?.focus();
  };
  // On open, focus goes to the search field, or to the first selected option.
  useEffect(() => {
    if (open) focusList();
  }, [open]);

  const pick = (id: string) => {
    onChange([id]);
    close(true);
  };
  // Never leaves nothing selected: unchecking the last option is ignored.
  const toggle = (id: string, on: boolean) => {
    const next = options.filter((o) => (o.id === id ? on : checked.includes(o))).map((o) => o.id);
    if (next.length) setDraft(next);
  };
  // The options of the open tab: every option without `kinds`.
  const favoritesTab = tab === FAVORITES_TAB;
  const openKind = kinds?.find((k) => k.value === tab);
  // With `kinds`: favorites first, then by kind, alphabetically inside each.
  const kindOrder = (o: FilterOption) => kinds?.findIndex((k) => k.value === o.kind) ?? 0;
  const sorted = kinds
    ? [...options].sort(
        (a, b) =>
          Number(pinned.includes(b.id)) - Number(pinned.includes(a.id)) ||
          kindOrder(a) - kindOrder(b) ||
          a.label.localeCompare(b.label, 'en', { numeric: true }),
      )
    : options;
  const scope = favoritesTab
    ? sorted.filter((o) => favorites.includes(o.id))
    : openKind
      ? sorted.filter((o) => o.kind === openKind.value)
      : sorted;
  const scopeName = favoritesTab ? 'favorites' : (openKind?.label ?? label).toLowerCase();
  // The All tab mixes kinds that contain each other, so it has no "select all" item.
  const scopeAllLabel = kinds ? (favoritesTab ? 'All favorites' : openKind?.allLabel) : allLabel;
  const checkedInScope = scope.filter((o) => checked.includes(o));
  const allChecked = scope.length > 1 && checkedInScope.length === scope.length;
  // "All" checks every option of the tab; unchecking it keeps only the first one when nothing else is checked.
  const toggleAll = () => {
    const next = options.filter((o) => (scope.includes(o) ? !allChecked : checked.includes(o))).map((o) => o.id);
    setDraft(next.length ? next : [scope[0].id]);
  };
  const openTab = (next: string) => {
    setTab(next);
    setPinned(favorites);
    popup.current?.querySelector('[role="tabpanel"]')?.parentElement?.scrollTo(0, 0);
  };
  // Switching the mode applies nothing: unapplied changes are dropped, and the page changes on the next pick or Apply.
  const switchMode = (on: boolean) => {
    setSeveral(on);
    setDraft(null);
  };
  const apply = () => {
    onChange(checked.map((o) => o.id));
    close(true);
  };
  // The footer goes away with the changes, so focus returns to the list.
  const discard = () => {
    setDraft(null);
    focusList();
  };

  const q = query.trim().toLowerCase();
  const shown = q
    ? scope.filter((o) => [o.label, o.description, o.group].some((t) => t?.toLowerCase().includes(q)))
    : scope;
  // Kinds are sorted, never grouped under headings: every item has its kind's icon.
  const groupOf = (o: FilterOption) => (kinds ? '' : (o.group ?? ''));
  const groups = [...new Set(scope.map(groupOf))];
  const grouped = groups.length > 1;
  const sections = (grouped ? groups : ['']).map((g) => ({
    group: g,
    items: grouped ? shown.filter((o) => groupOf(o) === g) : shown,
  }));

  const row = (o: FilterOption) => {
    const on = checked.includes(o);
    const kind = kinds?.find((k) => k.value === o.kind);
    const canFavorite = kind && onFavoritesChange;
    const content = (
      <>
        {kind && (
          <ItemMedia>
            <Icon name={kind.icon} />
          </ItemMedia>
        )}
        <ItemContent>
          <ItemTitle>{o.label}</ItemTitle>
          {variant === 'double' && <ItemDescription>{o.description}</ItemDescription>}
        </ItemContent>
        {(o.contents || canFavorite) && (
          <ItemActions>
            {o.contents && (
              <div className="flex gap-s">
                {o.contents.map((c) => (
                  <ContentsBadge key={c.label} {...c} />
                ))}
              </div>
            )}
            {canFavorite && (
              <FavoriteButton
                favorite={favorites.includes(o.id)}
                // The star only changes the favorite, it never picks the item.
                onClick={(e) => e.stopPropagation()}
                onChange={(add) => onFavoritesChange(add ? [...favorites, o.id] : favorites.filter((id) => id !== o.id))}
              />
            )}
          </ItemActions>
        )}
      </>
    );
    return multiple ? (
      <Item key={o.id} as="label" selected={on} data-selected={on || undefined}>
        <ItemMedia>
          <Checkbox checked={on} onChange={(e) => toggle(o.id, e.target.checked)} />
        </ItemMedia>
        {content}
      </Item>
    ) : (
      <Item key={o.id} selected={on} data-selected={on || undefined} onClick={() => pick(o.id)}>
        <ItemTrigger aria-label={o.label} aria-pressed={on} />
        {content}
      </Item>
    );
  };

  const header = (
    <>
      <PopupHeader
        title={label}
        actions={
          selection === 'switchable' && (
            <Switch title="Select multiple" checked={several} onChange={(e) => switchMode(e.target.checked)} />
          )
        }
      />
      {searchable && (
        <div data-slot="filter-search" className="px-l">
          <Input
            id={searchId}
            size="s"
            leadingIcon="search"
            placeholder={`Search ${scopeName}`}
            aria-label={`Search ${scopeName}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}
      {kinds && (
        <div className="px-l pt-l">
          <TabsList aria-label={label}>
            <TabsTrigger value={ALL_TAB}>All</TabsTrigger>
            {kinds.map((k) => (
              <TabsTrigger key={k.value} value={k.value} icon={k.icon} label={k.label} />
            ))}
            {onFavoritesChange && <TabsTrigger value={FAVORITES_TAB} icon="star" label="Favorites" />}
          </TabsList>
        </div>
      )}
    </>
  );

  const list = (
    <>
      {multiple && !q && scope.length > 2 && scopeAllLabel && (
        <>
          <ItemGroup variant="single">
            <Item as="label" selected={allChecked}>
              <ItemMedia>
                <Checkbox checked={allChecked} indeterminate={!allChecked && checkedInScope.length > 0} onChange={toggleAll} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{scopeAllLabel}</ItemTitle>
              </ItemContent>
            </Item>
          </ItemGroup>
          <ItemSeparator />
        </>
      )}
      {favoritesTab && scope.length === 0 ? (
        <Empty size="s">
          <EmptyHeader>
            <EmptyTitle>No Favorites Yet</EmptyTitle>
            <EmptyDescription>Add one with the star next to its name.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        shown.length === 0 && <p className="px-l py-m text-body-m text-on-surface-muted">No matches</p>
      )}
      {sections
        .filter((s) => s.items.length > 0)
        .map((s, i) => (
          <div key={s.group}>
            {grouped && i > 0 && <ItemSeparator />}
            {grouped && <ItemGroupLabel>{s.group}</ItemGroupLabel>}
            <ItemGroup variant={variant} aria-label={grouped ? s.group : label}>
              {s.items.map(row)}
            </ItemGroup>
          </div>
        ))}
    </>
  );

  const ids = checked.map((o) => o.id);
  const saveActions = [
    ...(onSaveAsFilter ? [{ label: 'Save as Filter', itemLabel: 'Save as filter', onClick: () => onSaveAsFilter(ids) }] : []),
    ...(onSaveAsSegment
      ? [{ label: 'Save as Segment', itemLabel: 'Save as segment', onClick: () => onSaveAsSegment(ids) }]
      : []),
  ];
  const canSave = selection !== 'single' && saveActions.length > 0;
  // An applied selection of several options can still be saved, so the footer stays for it.
  const footerShown = changed || (multiple && canSave && checked.length > 1);

  const container = (body: ReactNode) => (
    <Container
      variant="dropdown"
      // Room for the save actions as buttons, in both modes, so switching does not resize the dropdown.
      size={canSave ? 'xl' : 'm'}
      role="dialog"
      aria-label={label}
      header={header}
      footer={
        <FloatingFooter
          count={footerShown ? checked.length : 0}
          // With save actions the count is the number alone, so all of them fit in the dropdown as buttons.
          countLabel={canSave ? String(checked.length) : undefined}
          actions={[
            { label: 'Apply', onClick: apply, disabled: !changed },
            ...saveActions,
          ]}
          onClose={discard}
          closeLabel="Discard Changes"
          closeDisabled={!changed}
        />
      }
      className="max-w-full"
    >
      {body}
    </Container>
  );

  return (
    <div ref={root} className={clsx('relative inline-flex', className)}>
      <Badge
        variant="outline"
        label={text}
        leadingIcon={selectedKind?.icon ?? icon}
        trailingIcon="expand-down"
        disabled={disabled || options.length === 0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        onClick={() => (open ? close(false) : show())}
      />
      {open && (
        <FloatingPopup anchor={root} align={align} popupRef={popup} onDismiss={(reason) => close(reason === 'escape')}>
          {kinds ? (
            <Tabs value={tab} onValueChange={openTab} className="min-h-0">
              {container(<TabsContent value={tab}>{list}</TabsContent>)}
            </Tabs>
          ) : (
            container(list)
          )}
        </FloatingPopup>
      )}
    </div>
  );
}
