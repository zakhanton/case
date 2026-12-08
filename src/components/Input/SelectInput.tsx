import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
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
 * An input with a trailing arrow. Clicking it opens a list of options. The list is a placeholder
 * until the Popup and Dropdown components are specified.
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
  const selected = options.find((o) => o.value === value);
  const caption = typeof error === 'string' && error ? error : undefined;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const pick = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
    setOpen(false);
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
          <ul
            role="listbox"
            aria-labelledby={label ? `${id}-label` : undefined}
            className="absolute top-full left-0 z-20 mt-s w-full rounded-md border border-line bg-surface py-s"
          >
            {options.map((option) => (
              <li key={option.value} role="option" aria-selected={option.value === value}>
                <button
                  type="button"
                  onClick={() => pick(option.value)}
                  className="flex h-height2 w-full items-center gap-l px-l text-left text-body-m text-on-ghost hover:bg-ghost-hover active:bg-ghost-pressed focus-visible:bg-ghost-hover focus-visible:outline-none"
                >
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.value === value && <Icon name="done" className="text-on-surface-accent" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  );
}
