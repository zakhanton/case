import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { ChoiceLayout, boxColors, focusRing, hiddenInput, type ChoiceTextSize } from '../Checkbox/choice';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'title'> {
  /** Text after the switch, sentence case. Without it, set `aria-label`. */
  title?: ReactNode;
  /** `m` Body M (default) or `s` Body S, regular weight. Use `s` only when asked. */
  textSize?: ChoiceTextSize;
}

/** Turns a setting On or Off right away, with no Save step. */
export function Switch({
  title,
  textSize = 'm',
  checked,
  defaultChecked = false,
  onChange,
  disabled,
  className,
  ...rest
}: SwitchProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;

  return (
    <ChoiceLayout
      title={title}
      textSize={textSize}
      disabled={disabled}
      className={className}
      control={
        <>
          <input
            type="checkbox"
            role="switch"
            className={hiddenInput}
            checked={on}
            disabled={disabled}
            onChange={(e) => {
              if (checked === undefined) setInner(e.target.checked);
              onChange?.(e);
            }}
            {...rest}
          />
          {/* Track 28×16, knob 10px with 2px around it; it moves 12px. */}
          <span
            aria-hidden
            className={clsx(
              'flex h-height1 w-7 items-center rounded-full border px-0.5 transition-colors',
              boxColors(on, disabled),
              focusRing,
            )}
          >
            <span
              className={clsx(
                'size-2.5 rounded-full bg-current transition-transform',
                on && 'translate-x-3 text-on-accent',
              )}
            />
          </span>
        </>
      }
    />
  );
}
