import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { FloatingPopup } from '../../lib/floating';
import { Button } from '../Button';
import { Container } from '../Container';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '../Empty';
import { PopupHeader } from '../Header';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '../Item';

/** A saved filter: conditions on formulas and variables, or a fixed selection without conditions. */
export interface QuickFilterOption {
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

export interface QuickFilterProps {
  /** The saved filters, in list order. */
  filters: QuickFilterOption[];
  /** Id of the applied filter; `null` when none is. Reset it when people change by hand what the filter selected. */
  value: string | null;
  /** Called with the picked filter's id. The page then selects what the filter stands for. */
  onChange: (id: string) => void;
  /** Called by the "New Filter" button in the popup header. */
  onCreate?: () => void;
  /** The button edge the popup lines up with: `end` (default) or `start`. */
  align?: 'start' | 'end';
  /** Start with the popup open. For previews. */
  defaultOpen?: boolean;
  className?: string;
}

/** Second line of a filter: "1 condition", "3 conditions", "No conditions · 4 assets". */
function details({ conditions, selection, disabled }: QuickFilterOption) {
  const count = conditions === 0 ? 'No conditions' : conditions === 1 ? '1 condition' : `${conditions} conditions`;
  const extra = disabled ? 'nothing matches' : conditions === 0 ? selection : undefined;
  return extra ? `${count} · ${extra}` : count;
}

/**
 * The page's "Filter" button: opens the list of saved quick filters with an action to create a new one. While a filter
 * is applied the button is On and shows its name.
 */
export function QuickFilter({
  filters,
  value,
  onChange,
  onCreate,
  align = 'end',
  defaultOpen = false,
  className,
}: QuickFilterProps) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const applied = filters.find((f) => f.id === value);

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
            aria-label="Quick Filters"
            header={
              <PopupHeader
                title="Quick Filters"
                actions={
                  <Button variant="ghost" size="s" leadingIcon="add-round" onClick={create}>
                    New Filter
                  </Button>
                }
              />
            }
            className="max-w-full"
          >
            {filters.length === 0 ? (
              <Empty size="s">
                <EmptyHeader>
                  <EmptyTitle>No Quick Filters Yet</EmptyTitle>
                  <EmptyDescription>Create one to get back to the same assets in one click.</EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              <ItemGroup variant="double" aria-label="Quick Filters">
                {filters.map((f) => (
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
          </Container>
        </FloatingPopup>
      )}
    </div>
  );
}
