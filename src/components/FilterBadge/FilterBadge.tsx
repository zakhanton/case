import { useEffect, useId, useRef, useState } from 'react';
import clsx from 'clsx';
import { FloatingPopup } from '../../lib/floating';
import { Badge } from '../Badge';
import { Checkbox } from '../Checkbox';
import { Container } from '../Container';
import { FloatingFooter } from '../Footer';
import { PopupHeader } from '../Header';
import type { IconName } from '../Icon';
import { Input } from '../Input';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupLabel,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '../Item';
import { Switch } from '../Switch';

/** One option of a filter: an asset, a legal entity. */
export interface FilterOption {
  id: string;
  /** Name in the list and on the badge while it is the only one selected. */
  label: string;
  /** Second line in the list ("Office · Hamburg"). When any option has one, the list uses `double` items. */
  description?: string;
  /** Group heading the option is listed under (legal entities by asset). Shown only when there is more than one group. */
  group?: string;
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
  /** Leading icon of the badge, by name from the Icons tab: `building` for assets, `group-share` for legal entities. */
  icon?: IconName;
  /** The options, in list order. */
  options: FilterOption[];
  /** Ids of the selected options. Never empty while there are options. */
  value: string[];
  /** Called with the new selection: on a pick in `single`, on Apply in `multiple`. */
  onChange: (value: string[]) => void;
  /**
   * Shows a "Save as Filter" action after Apply in the floating footer, to save the checked options as a quick filter
   * (`QuickFilter`). Called with their ids; nothing is applied. For assets.
   */
  onSaveAsFilter?: (value: string[]) => void;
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

/**
 * A page header filter: a size `s` `outline` `Badge` showing what is selected (one name, "3 assets", "All assets",
 * or "2 of 2") that opens a dropdown of the options as `Item`s, for one or several of them. Dashboards filter by
 * assets and legal entities with it.
 */
export function FilterBadge({
  label,
  icon,
  options,
  value,
  onChange,
  onSaveAsFilter,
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
  const root = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const searchId = useId();

  const multiple = selection === 'multiple' || (selection === 'switchable' && several);
  const selected = options.filter((o) => value.includes(o.id));
  const all = options.length > 1 && selected.length === options.length;
  // What the list shows: the draft in `multiple`, the applied selection otherwise. The badge always shows the applied one.
  const checked = multiple && draft ? options.filter((o) => draft.includes(o.id)) : selected;
  const allChecked = options.length > 1 && checked.length === options.length;
  const changed = checked.length !== selected.length || checked.some((o) => !value.includes(o.id));
  const selectedText = () => {
    if (badgeText === 'count' && options.length > 1) return `${selected.length} of ${options.length}`;
    if (selected.length === 1) return selected[0].label;
    if (all && allLabel) return allLabel;
    return countLabel?.(selected.length) ?? `${selected.length} ${label.toLowerCase()}`;
  };
  const text = selectedText();
  const searchable = search ?? options.length > 8;
  const variant = options.some((o) => o.description) ? 'double' : 'single';

  const show = () => {
    if (selected.length > 1) setSeveral(true);
    setOpen(true);
  };
  // Closing without Apply drops the changes.
  const close = (refocus: boolean) => {
    setOpen(false);
    setDraft(null);
    setQuery('');
    if (refocus) root.current?.querySelector('button')?.focus();
  };

  const focusList = () => {
    const el = popup.current;
    const target = el?.querySelector<HTMLElement>('[data-slot="filter-search"] input') ??
      el?.querySelector<HTMLElement>('[data-selected] input, [data-selected]') ??
      el?.querySelector<HTMLElement>('[data-slot="item"] input, [data-slot="item"]');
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
  // "All" selects every option; unchecking it keeps only the first one.
  const toggleAll = () => setDraft(allChecked ? [options[0].id] : options.map((o) => o.id));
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
    ? options.filter((o) => [o.label, o.description, o.group].some((t) => t?.toLowerCase().includes(q)))
    : options;
  const groups = [...new Set(options.map((o) => o.group ?? ''))];
  const grouped = groups.length > 1;
  const sections = (grouped ? groups : ['']).map((g) => ({
    group: g,
    items: grouped ? shown.filter((o) => (o.group ?? '') === g) : shown,
  }));

  const row = (o: FilterOption) => {
    const on = checked.includes(o);
    const content = (
      <ItemContent>
        <ItemTitle>{o.label}</ItemTitle>
        {variant === 'double' && <ItemDescription>{o.description}</ItemDescription>}
      </ItemContent>
    );
    return multiple ? (
      <Item key={o.id} as="label" selected={on} data-selected={on || undefined}>
        <ItemMedia>
          <Checkbox checked={on} onChange={(e) => toggle(o.id, e.target.checked)} />
        </ItemMedia>
        {content}
      </Item>
    ) : (
      <Item key={o.id} as="button" selected={on} data-selected={on || undefined} aria-pressed={on} onClick={() => pick(o.id)}>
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
            placeholder={`Search ${label.toLowerCase()}`}
            aria-label={`Search ${label.toLowerCase()}`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}
    </>
  );

  return (
    <div ref={root} className={clsx('relative inline-flex', className)}>
      <Badge
        variant="outline"
        label={text}
        leadingIcon={icon}
        trailingIcon="expand-down"
        disabled={disabled || options.length === 0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${text}`}
        onClick={() => (open ? close(false) : show())}
      />
      {open && (
        <FloatingPopup anchor={root} align={align} popupRef={popup} onDismiss={(reason) => close(reason === 'escape')}>
          <Container
            variant="dropdown"
            size="m"
            role="dialog"
            aria-label={label}
            header={header}
            footer={
              <FloatingFooter
                count={changed ? checked.length : 0}
                // With two actions the count is the number alone, so both fit in the dropdown as buttons.
                countLabel={onSaveAsFilter && String(checked.length)}
                actions={[
                  { label: 'Apply', onClick: apply },
                  ...(onSaveAsFilter
                    ? [{ label: 'Save as Filter', itemLabel: 'Save as filter', onClick: () => onSaveAsFilter(checked.map((o) => o.id)) }]
                    : []),
                ]}
                onClose={discard}
                closeLabel="Discard Changes"
              />
            }
            className="max-w-full"
          >
            {multiple && !q && options.length > 2 && allLabel && (
              <>
                <ItemGroup variant="single">
                  <Item as="label" selected={allChecked}>
                    <ItemMedia>
                      <Checkbox checked={allChecked} indeterminate={!allChecked && checked.length > 0} onChange={toggleAll} />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{allLabel}</ItemTitle>
                    </ItemContent>
                  </Item>
                </ItemGroup>
                <ItemSeparator />
              </>
            )}
            {shown.length === 0 && <p className="px-l py-m text-body-m text-on-surface-muted">No matches</p>}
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
          </Container>
        </FloatingPopup>
      )}
    </div>
  );
}
