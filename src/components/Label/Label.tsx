import type { LabelHTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export type LabelSize = 's' | 'm';

export interface LabelProps extends LabelHTMLAttributes<HTMLElement> {
  /** Label text, sentence case. */
  children: ReactNode;
  /** `s` uses Body S, `m` uses Body M, both medium weight. Defaults to `s`. */
  size?: LabelSize;
  /**
   * Element to render. `label` (default) above an input, with `htmlFor`; `legend` as the first
   * child of a `fieldset` above a group of checkboxes or radio buttons.
   */
  as?: 'label' | 'legend';
}

const sizes: Record<LabelSize, string> = {
  s: 'text-body-s',
  m: 'text-body-m',
};

/** Text above an input or a group of checkboxes / radio buttons. */
export function Label({ size = 's', as: Tag = 'label', className, children, ...rest }: LabelProps) {
  return (
    <Tag className={clsx('block font-medium text-on-surface', sizes[size], className)} {...rest}>
      {children}
    </Tag>
  );
}
