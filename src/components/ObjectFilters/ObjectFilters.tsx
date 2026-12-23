import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { FloatingPopup } from '../../lib/floating';
import { Button } from '../Button';
import { Container } from '../Container';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '../Empty';
import { PopupHeader } from '../Header';
import { Icon } from '../Icon';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupLabel,
  ItemSeparator,
  ItemTitle,
} from '../Item';

/** A saved filter: conditions on formulas and variables, or a fixed selection without conditions. */
export interface SavedFilterOption {
  id: string;
  /** Name people gave it: "Bottom 5 Occupancy", "NOI Top Performers". Shown in the list and on the button while applied. */
  name: string;
  /** Number of conditions. 0: a fixed selection (specific assets and legal entities). */
  conditions: number;
  /** What a filter without conditions selects, sentence case: "4 assets". Shown after "No conditions". */
  selection?: string;
  /** Can't be applied now: nothing meets its conditions. */
  disabled?: boolean;
}

/** One of the most often used filters: a property or figure of the objects to filter by. */
export interface QuickFilterOption {
  id: string;
  /** What it filters by, Title Case: "State", "Unit Count". */
  name: string;
}

export interface ObjectFiltersProps {
  /** The "Saved Filters" group, in list order. */
  savedFilters: SavedFilterOption[];
  /** The "Quick Filters" group: the most often used filters, in list order. "More Filters" always follows them. */
  quickFilters: QuickFilterOption[];
  /** Id of the applied saved filter; `null` when none is. Reset it when people change by hand what the filter selected. */
  value: string | null;
  /** Called with the picked saved filter's id. The page then selects what the filter stands for. */
  onChange: (id: string) => void;
  /** Called with the id of a clicked quick filter, to set its values. The popup stays open. */
  onQuickFilter?: (id: string) => void;
  /** Called by "More Filters", the last quick filter item, to show every other filter. The popup stays open. */
  onMoreFilters?: () => void;
  /** Called by the "New Filter" button in the popup header. */
  onCreate?: () => void;
  /** The button edge the popup lines up with: `end` (default) or `start`. */
  align?: 'start' | 'end';
  /** Start with the popup open. For previews. */
  defaultOpen?: boolean;
  className?: string;
}

/** Second line of a saved filter: "1 condition", "3 conditions", "No conditions · 4 assets". */
function details({ conditions, selection, disabled }: SavedFilterOption) {
  const count = conditions === 0 ? 'No conditions' : conditions === 1 ? '1 condition' : `${conditions} conditions`;
  const extra = disabled ? 'nothing matches' : conditions === 0 ? selection : undefined;
  return extra ? `${count} · ${extra}` : count;
}

/** A quick filter: a chevron, as it leads to the filter's values instead of applying something at once. */
function QuickFilterItem({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <Item as="button" onClick={onClick}>
      <ItemContent>
        <ItemTitle>{name}</ItemTitle>
      </ItemContent>
      <ItemActions>
        <Icon name="expand-right" className="text-on-surface-muted" />
      </ItemActions>
    </Item>
  );
}

/**
 * The page's "Filter" button: opens the object filters in two groups, the saved filters and the quick filters (the most
 * often used ones), with an action to create a new one. While a saved filter is applied the button is On and shows its name.
 */
export function ObjectFilters({
  savedFilters,
  quickFilters,
  value,
  onChange,
  onQuickFilter,
  onMoreFilters,
  onCreate,
  align = 'end',
  defaultOpen = false,
  className,
}: ObjectFiltersProps) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const applied = savedFilters.find((f) => f.id === value);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) root.current?.querySelector('button')?.focus();
  };

  // On open, focus goes to the applied filter, or to the first one.
  useEffect(() => {
    if (!open) return;
    const el = popup.current;
    const target =
      el?.querySelector<HTMLElement>('[data-slot="item"][aria-pressed="true"]') ??
      el?.querySelector<HTMLElement>('[data-slot="item"]:not(:disabled)');
    target?.focus();
  }, [open]);

  const pick = (id: string) => {
    if (id !== value) onChange(id);
    close(true);
  };
  const create = () => {
    close(true);
    onCreate?.();
  };

  return (
    <div ref={root} className={clsx('relative inline-flex min-w-0', className)}>
      <Button
        trailingIcon="filter-alt-2"
        // On (pressed) colors without `aria-pressed`: the button opens a popup, it doesn't toggle the filter.
        pressed={Boolean(applied)}
        aria-pressed={undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={applied ? `Filter: ${applied.name}` : undefined}
        onClick={() => (open ? close(false) : setOpen(true))}
      >
        <span className="max-w-width15 truncate">{applied?.name ?? 'Filter'}</span>
      </Button>
      {open && (
        <FloatingPopup anchor={root} align={align} popupRef={popup} onDismiss={(reason) => close(reason === 'escape')}>
          <Container
            variant="popup"
            size="m"
            role="dialog"
            aria-label="Object Filters"
            header={
              <PopupHeader
                title="Object Filters"
                actions={
                  <Button variant="ghost" size="s" leadingIcon="add-round" onClick={create}>
                    New Filter
                  </Button>
                }
              />
            }
            className="max-w-full"
          >
            <ItemGroupLabel>Saved Filters</ItemGroupLabel>
            {savedFilters.length === 0 ? (
              <Empty size="s">
                <EmptyHeader>
                  <EmptyTitle>No Saved Filters Yet</EmptyTitle>
                  <EmptyDescription>Create one to get back to the same assets in one click.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ItemGroup variant="double" aria-label="Saved Filters">
                {savedFilters.map((f) => (
                  <Item
                    key={f.id}
                    as="button"
                    selected={f.id === value}
                    disabled={f.disabled}
                    aria-pressed={f.id === value}
                    onClick={() => pick(f.id)}
                  >
                    <ItemContent>
                      <ItemTitle>{f.name}</ItemTitle>
                      <ItemDescription>{details(f)}</ItemDescription>
                    </ItemContent>
                  </Item>
                ))}
              </ItemGroup>
            )}
            <ItemSeparator />
            <ItemGroupLabel>Quick Filters</ItemGroupLabel>
            <ItemGroup variant="single" aria-label="Quick Filters">
              {quickFilters.map((f) => (
                <QuickFilterItem key={f.id} name={f.name} onClick={() => onQuickFilter?.(f.id)} />
              ))}
              <QuickFilterItem name="More Filters" onClick={() => onMoreFilters?.()} />
            </ItemGroup>
          </Container>
        </FloatingPopup>
      )}
    </div>
  );
}
