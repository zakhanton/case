import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { Icon } from '../Icon';
import { ChoiceLayout, boxColors, focusRing, hiddenInput, type ChoiceTextSize } from './choice';

export type { ChoiceTextSize } from './choice';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'title'> {
  /** Text after the checkbox, sentence case. Without it, set `aria-label`. */
  title?: ReactNode;
  /** `m` Body M (default) or `s` Body S, regular weight. Use `s` only when asked. */
  textSize?: ChoiceTextSize;
  /** Some, not all, of the nested options are checked. Shows a dash. */
  indeterminate?: boolean;
}

export function Checkbox({
  title,
  textSize = 'm',
  indeterminate = false,
  checked,
  defaultChecked = false,
  onChange,
  disabled,
  className,
  ...rest
}: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  const [inner, setInner] = useState(defaultChecked);
  const isChecked = checked ?? inner;
  const on = isChecked || indeterminate;

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <ChoiceLayout
      title={title}
      textSize={textSize}
      disabled={disabled}
      className={className}
      control={
        <>
          <input
            ref={ref}
            type="checkbox"
            className={hiddenInput}
            checked={isChecked}
            disabled={disabled}
            onChange={(e) => {
              if (checked === undefined) setInner(e.target.checked);
              onChange?.(e);
            }}
            {...rest}
          />
          <span
            aria-hidden
            className={clsx(
              'flex size-height1 items-center justify-center rounded-sm border transition-colors',
              boxColors(on, disabled),
              focusRing,
            )}
          >
            {indeterminate ? (
              <span className="h-0.5 w-2 rounded-full bg-current text-on-accent" />
            ) : (
              isChecked && <Icon name="done" size={12} className="text-on-accent" />
            )}
          </span>
        </>
      }
    />
  );
}
