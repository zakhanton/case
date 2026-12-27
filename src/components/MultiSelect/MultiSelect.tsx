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
  const remove = (picked: string) => {
    onChange(value.filter((v) => v !== picked));
    // The badge is gone: the focus goes to the button, not to the top of the page.
    button.current?.querySelector('button')?.focus();
  };

  const q = query.trim().toLowerCase();
  const shown = q ? options.filter((o) => `${o.label} ${o.description ?? ''}`.toLowerCase().includes(q)) : options;
  const groups = [...new Set(shown.map((o) => o.group ?? ''))];
  const variant = options.some((o) => o.description) ? 'double' : 'single';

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
        {value.map((v) => {
          const option = options.find((o) => o.value === v);
          if (!option) return null;
          return (
            <Badge
              key={v}
              variant="secondary"
              label={option.label}
              leadingIcon={option.icon}
              trailingIcon="close-round"
              disabled={disabled}
              aria-label={`Remove ${option.label}`}
              onClick={() => remove(v)}
            />
          );
        })}
        <div ref={button} className="inline-flex">
          <Button
            size="s"
            leadingIcon="add-round"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => (open ? close(false) : setOpen(true))}
          >
            {addLabel}
          </Button>
        </div>
        {open && (
          <FloatingPopup anchor={row} popupRef={list} flip onDismiss={(reason) => close(reason === 'escape')}>
            <Container
              variant="dropdown"
              size={variant === 'double' ? 'm' : 's'}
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
