import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { FloatingPopup } from '../../lib/floating';
import { Container } from '../Container';
import { Item, ItemContent, ItemTitle } from '../Item';
import { Icon, type IconName } from '../Icon';
import { Field } from './Field';
import { boxBase, boxState, heightClasses, labelSizeFor, type InputSize } from './inputStyles';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectInputProps {
  /** Options shown in the list when the input is clicked. */
  options: SelectOption[];
  /** Selected value (controlled). */
  value?: string;
  /** Initially selected value (uncontrolled). */
  defaultValue?: string;
  /** Called with the value of the picked option. */
  onChange?: (value: string) => void;
  /** Text shown in `on-surface-muted` while nothing is selected. */
  placeholder?: string;
  /** `s` 24px, `m` 32px (default), `l` 48px, like buttons. Padding does not change. */
  size?: InputSize;
  /** Label above the input, sentence case. `l` inputs use the `m` label, others the `s` label. */
  label?: ReactNode;
  /** Icon before the text, by name from the Icons tab. The trailing arrow is always there. */
  leadingIcon?: IconName;
  /** `true` gives a `line-danger` stroke. A string also shows it as a caption under the input. */
  error?: boolean | string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

/**
 * An input with a trailing arrow. Clicking it opens a list of options in a dropdown `Container`, which lies over the
 * page (`FloatingPopup`), so the card or panel around the input never cuts it off.
 */
export function SelectInput({
  options,
  value: valueProp,
  defaultValue,
  onChange,
  placeholder,
  size = 'm',
  label,
  leadingIcon,
  error,
  disabled,
  id: idProp,
  className,
}: SelectInputProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);
  const caption = typeof error === 'string' && error ? error : undefined;

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) root.current?.querySelector('button')?.focus();
  };

  // On open, focus goes to the selected option, or to the first one.
  useEffect(() => {
    if (!open) return;
    const el = list.current;
    const target =
      el?.querySelector<HTMLElement>('[aria-selected="true"] [data-slot="item"]') ??
      el?.querySelector<HTMLElement>('[data-slot="item"]');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  const pick = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
    close(true);
  };

  const onListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    // The list is outside the form's tab order: Tab closes it and moves on from the input.
    if (e.key === 'Tab') return close(true);
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-slot="item"]')];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const to =
      e.key === 'ArrowDown' ? at + 1 : e.key === 'ArrowUp' ? at - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : -1;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'Home' || e.key === 'End') e.preventDefault();
    items[to]?.focus();
  };

  return (
    <Field
      label={label}
      labelSize={labelSizeFor(size)}
      labelId={`${id}-label`}
      caption={caption}
      captionId={`${id}-caption`}
      className={className}
    >
      <div ref={root} className="relative w-full">
        <button
          type="button"
          id={id}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={label ? `${id}-label ${id}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={caption ? `${id}-caption` : undefined}
          onClick={() => setOpen((o) => !o)}
          className={clsx(
            boxBase,
            heightClasses[size],
            boxState({ error: !!error, disabled, active: open }),
            'text-left outline-none',
          )}
        >
          {leadingIcon && <Icon name={leadingIcon} className={disabled ? undefined : 'text-on-surface-muted'} />}
          <span className={clsx('min-w-0 flex-1 truncate', !selected && !disabled && 'text-on-surface-muted')}>
            {selected ? selected.label : placeholder}
          </span>
          <Icon
            name="expand-down"
            className={clsx('transition-transform', open && 'rotate-180', !disabled && 'text-on-surface-muted')}
          />
        </button>
        {open && (
          <FloatingPopup
            anchor={root}
            popupRef={list}
            matchWidth
            flip
            onDismiss={(reason) => close(reason === 'escape')}
          >
            <Container variant="dropdown" className="max-w-full min-w-full">
              <ul role="listbox" aria-labelledby={label ? `${id}-label` : undefined} onKeyDown={onListKeyDown}>
                {options.map((option) => (
                  <li key={option.value} role="option" aria-selected={option.value === value}>
                    <Item as="button" selected={option.value === value} onClick={() => pick(option.value)}>
                      <ItemContent>
                        <ItemTitle>{option.label}</ItemTitle>
                      </ItemContent>
                      {option.value === value && <Icon name="done" className="text-on-surface-accent" />}
                    </Item>
                  </li>
                ))}
              </ul>
            </Container>
          </FloatingPopup>
        )}
      </div>
    </Field>
  );
}
