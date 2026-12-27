import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { Icon, type IconName } from '../Icon';
import { Field } from './Field';
import { boxBase, boxState, heightClasses, labelSizeFor, type InputSize } from './inputStyles';

export type { InputSize } from './inputStyles';
export { inputSizes } from './inputStyles';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** `s` 24px, `m` 32px (default), `l` 48px, like buttons. Padding does not change. */
  size?: InputSize;
  /** Label above the input, Title Case. `l` inputs use the `m` label, others the `s` label. */
  label?: ReactNode;
  /** Icon before the text, by name from the Icons tab. */
  leadingIcon?: IconName;
  /** Icon after the text. For an arrow that opens a list of options, use `SelectInput`. */
  trailingIcon?: IconName;
  /** Unit before the text, in `on-surface-muted`: "$". */
  unitBefore?: string;
  /** Unit after the text, in `on-surface-muted`: "%", "sq ft". */
  unitAfter?: string;
  /** `true` gives a `line-danger` stroke. A string also shows it as a caption under the input. */
  error?: boolean | string;
}

export function Input({
  size = 'm',
  label,
  leadingIcon,
  trailingIcon,
  unitBefore,
  unitAfter,
  error,
  disabled,
  id: idProp,
  className,
  ...rest
}: InputProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const caption = typeof error === 'string' && error ? error : undefined;
  const captionId = `${id}-caption`;
  const unit = (text: string) => (
    <span className={clsx('shrink-0', !disabled && 'text-on-surface-muted')}>{text}</span>
  );

  return (
    <Field label={label} labelSize={labelSizeFor(size)} htmlFor={id} caption={caption} captionId={captionId} className={className}>
      <div className={clsx(boxBase, heightClasses[size], boxState({ error: !!error, disabled }))}>
        {leadingIcon && <Icon name={leadingIcon} className={disabled ? undefined : 'text-on-surface-muted'} />}
        {unitBefore && unit(unitBefore)}
        <input
          id={id}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={caption ? captionId : undefined}
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:placeholder:text-on-surface-disabled"
          {...rest}
        />
        {unitAfter && unit(unitAfter)}
        {trailingIcon && <Icon name={trailingIcon} className={disabled ? undefined : 'text-on-surface-muted'} />}
      </div>
    </Field>
  );
}
