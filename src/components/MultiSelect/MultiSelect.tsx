import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import clsx from 'clsx';
import { FloatingPopup } from '../../lib/floating';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Container } from '../Container';
import { PopupHeader } from '../Header';
import { Icon, type IconName } from '../Icon';
import { Input } from '../Input';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemGroupLabel, ItemMedia, ItemSeparator, ItemTitle } from '../Item';
import { Label } from '../Label';

export interface MultiSelectOption {
  value: string;
  label: string;
  /** Second line, sentence case: a role, an email address. Give it to all options or to none. */
  description?: string;
  /** Icon before the option. Give it to all options or to none. */
  icon?: IconName;
  /** The option is a person: their initials show in an `xs` or `m` `Avatar` before the name. */
  person?: boolean;
  /** Options with the same `group` are listed under it (`ItemGroupLabel`, Title Case), in the order of the options. */
  group?: string;
}

export interface MultiSelectProps {
  /** Label over the field, Title Case: "Tags", "Email Recipients". Also the title of the list. */
  label: string;
  /** Text of the button that opens the list, Title Case: "Add Tag". */
  addLabel: string;
  /** Everything people can pick. */
  options: MultiSelectOption[];
  /** Picked values, in the order their badges show. */
  value: string[];
  /** Called with the new list when people add or remove one. Changes apply right away, like in any form field. */
  onChange: (value: string[]) => void;
  /** Placeholder of the search field in the list, sentence case. Give it for more than 8 options. */
  search?: string;
  /**
   * Text for a whole group, by `group`: `{ Assets: 'All assets' }`, sentence case. The group's list starts with it, and
   * once everything in the group is picked one badge stands for all of it.
   */
  allLabels?: Record<string, string>;
  /** Most badges the field shows. The rest are behind an "8 more" badge that opens the list. Default: every badge. */
  limit?: number;
  /** Caption under the field, sentence case: what is missing. */
  error?: string;
  disabled?: boolean;
  /** Opens the list from the start (previews). */
  defaultOpen?: boolean;
  className?: string;
}

/**
 * A form field that holds several picks: a removable badge for each, then a button that opens a list with a
 * checkbox per option. The list lies over the page (`FloatingPopup`), so the card around the field never cuts it off.
 */
export function MultiSelect({
  label,
  addLabel,
  options,
  value,
  onChange,
  search,
  allLabels = {},
  limit = Infinity,
  error,
  disabled = false,
  defaultOpen = false,
  className,
}: MultiSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const [query, setQuery] = useState('');
  // The list opens under the whole row, so it stays in place while badges come and go.
  const row = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // On open, focus goes to the search field, or to the first option.
  useEffect(() => {
    if (open) list.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    setQuery('');
    if (refocus) button.current?.querySelector('button')?.focus();
  };
  const remove = (picked: string[]) => {
    onChange(value.filter((v) => !picked.includes(v)));
    // The badge is gone: the focus goes to the button, not to the top of the page.
    button.current?.querySelector('button')?.focus();
  };

  const q = query.trim().toLowerCase();
  const shown = q ? options.filter((o) => `${o.label} ${o.description ?? ''}`.toLowerCase().includes(q)) : options;
  const groups = [...new Set(shown.map((o) => o.group ?? ''))];
  const variant = options.some((o) => o.description) ? 'double' : 'single';

  /** Values of a group that has a text for all of it. */
  const wholeGroup = (group?: string) => (group && allLabels[group] ? options.filter((o) => o.group === group).map((o) => o.value) : []);
  const isWhole = (values: string[]) => values.length > 0 && values.every((v) => value.includes(v));
  // One badge per pick, and one for a group that is picked as a whole, in the place of its first pick.
  const badges: { key: string; label: string; icon?: IconName; values: string[] }[] = [];
  for (const v of value) {
    const option = options.find((o) => o.value === v);
    if (!option || badges.some((b) => b.values.includes(v))) continue;
    const all = wholeGroup(option.group);
    badges.push(
      isWhole(all)
        ? { key: `all-${option.group}`, label: allLabels[option.group!], icon: option.icon, values: all }
        : { key: v, label: option.label, icon: option.icon, values: [v] },
    );
  }
  const hidden = badges.length > limit ? badges.length - limit : 0;

  // Up and Down move between the search field and the options, as in every list.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const stops = [...e.currentTarget.querySelectorAll<HTMLElement>('input')];
    const at = stops.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    stops[e.key === 'ArrowDown' ? at + 1 : at - 1]?.focus();
  };

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={error ? `${id}-caption` : undefined}
      className={clsx('min-w-0', className)}
    >
      <Label as="legend" className="mb-s">
        {label}
      </Label>
      <div ref={row} className="flex min-h-height2 flex-wrap items-center gap-s">
        {badges.slice(0, limit).map((b) => (
          <Badge
            key={b.key}
            variant="secondary"
            label={b.label}
            leadingIcon={b.icon}
            trailingIcon="close-round"
            disabled={disabled}
            aria-label={`Remove ${b.label}`}
            onClick={() => remove(b.values)}
          />
        ))}
        {hidden > 0 && (
          <Badge variant="ghost" label={`${hidden} more`} disabled={disabled} aria-haspopup="dialog" onClick={() => setOpen(true)} />
        )}
        <div ref={button} className="inline-flex">
          <Button
            size="s"
            leadingIcon="add-round"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-caption` : undefined}
            onClick={() => (open ? close(false) : setOpen(true))}
          >
            {addLabel}
          </Button>
        </div>
        {open && (
          <FloatingPopup anchor={row} popupRef={list} flip onDismiss={(reason) => close(reason === 'escape')}>
            <Container
              variant="dropdown"
              // Icons take room from the names.
              size={variant === 'double' || options.some((o) => o.icon) ? 'm' : 's'}
              role="dialog"
              aria-label={label}
              onKeyDown={onKeyDown}
              header={
                <>
                  <PopupHeader title={label} />
                  {search && (
                    <div className="px-l">
                      <Input
                        size="s"
                        leadingIcon="search"
                        placeholder={search}
                        aria-label={search}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </div>
                  )}
                </>
              }
              className="max-w-full"
            >
              {shown.length === 0 && <p className="px-l py-m text-body-m text-on-surface-muted">No matches</p>}
              {groups.map((group, i) => (
                <div key={group}>
                  {i > 0 && <ItemSeparator />}
                  {group && <ItemGroupLabel>{group}</ItemGroupLabel>}
                  <ItemGroup variant={variant} aria-label={group || label}>
                    {!q && allLabels[group] && (
                      <Item as="label" selected={isWhole(wholeGroup(group))}>
                        <ItemMedia>
                          <Checkbox
                            checked={isWhole(wholeGroup(group))}
                            indeterminate={!isWhole(wholeGroup(group)) && wholeGroup(group).some((v) => value.includes(v))}
                            onChange={(e) => {
                              const rest = value.filter((v) => !wholeGroup(group).includes(v));
                              onChange(e.target.checked ? [...rest, ...wholeGroup(group)] : rest);
                            }}
                          />
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>{allLabels[group]}</ItemTitle>
                        </ItemContent>
                      </Item>
                    )}
                    {shown
                      .filter((o) => (o.group ?? '') === group)
                      .map((o) => {
                        const on = value.includes(o.value);
                        return (
                          <Item key={o.value} as="label" selected={on}>
                            <ItemMedia>
                              <Checkbox
                                checked={on}
                                onChange={(e) =>
                                  onChange(e.target.checked ? [...value, o.value] : value.filter((v) => v !== o.value))
                                }
                              />
                            </ItemMedia>
                            {o.person && (
                              <ItemMedia variant="avatar">
                                <Avatar name={o.label} size={variant === 'double' ? 'm' : 'xs'} />
                              </ItemMedia>
                            )}
                            {o.icon && (
                              <ItemMedia>
                                <Icon name={o.icon} />
                              </ItemMedia>
                            )}
                            <ItemContent>
                              <ItemTitle>{o.label}</ItemTitle>
                              {o.description && <ItemDescription>{o.description}</ItemDescription>}
                            </ItemContent>
                          </Item>
                        );
                      })}
                  </ItemGroup>
                </div>
              ))}
            </Container>
          </FloatingPopup>
        )}
      </div>
      {error && (
        <p id={`${id}-caption`} className="mt-s text-caption text-on-surface-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
