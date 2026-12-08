import type { FieldsetHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';
import { Label, type LabelSize } from '../Label';

export interface CheckboxGroupProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  /** Label above the group, sentence case. */
  label?: ReactNode;
  /** Label size. Defaults to `s`. */
  labelSize?: LabelSize;
  /** Stack vertically (default) or in a row. */
  direction?: 'vertical' | 'horizontal';
  /** `Checkbox` components. */
  children: ReactNode;
}

/** A set of checkboxes (or radio buttons) under one label. */
export function CheckboxGroup({
  label,
  labelSize = 's',
  direction = 'vertical',
  className,
  children,
  ...rest
}: CheckboxGroupProps) {
  return (
    <fieldset className={clsx('m-0 min-w-0 border-0 p-0', className)} {...rest}>
      {label && (
        <Label as="legend" size={labelSize} className="mb-s p-0">
          {label}
        </Label>
      )}
      <div className={clsx('flex', direction === 'vertical' ? 'flex-col gap-l' : 'flex-wrap gap-x-xxl gap-y-l')}>
        {children}
      </div>
    </fieldset>
  );
}
