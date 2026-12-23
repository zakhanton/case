import type { HTMLAttributes } from 'react';
import clsx from 'clsx';

export type PopupFooterProps = HTMLAttributes<HTMLDivElement>;

/**
 * Footer of a popup or dropdown with one action for the whole list ("More Filters"): always visible under the body, no
 * stroke. Holds one full-width size `m` `Button` (`fullWidth`).
 */
export function PopupFooter({ className, ...rest }: PopupFooterProps) {
  // The body above has its own bottom padding, so the button is `l` away from every edge.
  return <div {...rest} className={clsx('shrink-0 bg-surface px-l pb-l', className)} />;
}
