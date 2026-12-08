import { useContext, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { ChoiceLayout, boxColors, focusRing, hiddenInput, type ChoiceTextSize } from '../Checkbox/choice';
import { RadioGroupContext } from './RadioGroup';

export interface RadioButtonProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'title' | 'value'> {
  /** Value reported to the `RadioGroup`. */
  value: string;
  /** Text after the radio button, sentence case. Without it, set `aria-label`. */
  title?: ReactNode;
  /** `m` Body M (default) or `s` Body S, regular weight. Use `s` only when asked. */
  textSize?: ChoiceTextSize;
}

export function RadioButton({
  value,
  title,
  textSize = 'm',
  checked,
  defaultChecked = false,
  onChange,
  disabled: disabledProp,
  name,
  className,
  ...rest
}: RadioButtonProps) {
  const group = useContext(RadioGroupContext);
  const [inner, setInner] = useState(defaultChecked);
  const isChecked = group ? group.value === value : (checked ?? inner);
  const disabled = disabledProp ?? group?.disabled;

  return (
    <ChoiceLayout
      title={title}
      textSize={textSize}
      disabled={disabled}
      className={className}
      control={
        <>
          <input
            type="radio"
            className={hiddenInput}
            name={group?.name ?? name}
            value={value}
            checked={isChecked}
            disabled={disabled}
            onChange={(e) => {
              if (group) group.select(value);
              else if (checked === undefined) setInner(e.target.checked);
              onChange?.(e);
            }}
            {...rest}
          />
          <span
            aria-hidden
            className={clsx(
              'flex size-height1 items-center justify-center rounded-full border transition-colors',
              boxColors(isChecked, disabled),
              focusRing,
            )}
          >
            {isChecked && <span className="size-1.5 rounded-full bg-current text-on-accent" />}
          </span>
        </>
      }
    />
  );
}
