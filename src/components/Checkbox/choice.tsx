import { useContext, type ReactNode } from 'react';
import { InsideItemLabel } from '../Item/context';
import clsx from 'clsx';

/** Text size of a checkbox, radio button or switch title. `m` (Body M) is the default. */
export type ChoiceTextSize = 's' | 'm';

/**
 * Shared layout of Checkbox, RadioButton and Switch: the 16px control, then an optional title
 * (regular weight). The control lines up with the first line of the title.
 */
export function ChoiceLayout({
  control,
  title,
  textSize = 'm',
  disabled,
  className,
}: {
  control: ReactNode;
  title?: ReactNode;
  textSize?: ChoiceTextSize;
  disabled?: boolean;
  className?: string;
}) {
  // Inside an Item that is itself a <label>, a nested <label> is invalid; the item labels the control.
  const Wrapper = useContext(InsideItemLabel) ? 'span' : 'label';
  return (
    <Wrapper
      className={clsx(
        'group/choice inline-flex items-start gap-l',
        textSize === 'm' ? 'text-body-m' : 'text-body-s',
        disabled ? 'cursor-not-allowed text-on-surface-disabled' : 'cursor-pointer text-on-surface',
        className,
      )}
    >
      {/* Body M lines are 20px, the control 16px: 2px down to center it on the first line. */}
      <span className={clsx('relative inline-flex shrink-0', title && textSize === 'm' && 'mt-xs')}>{control}</span>
      {title && <span>{title}</span>}
    </Wrapper>
  );
}

/** Native input, visually hidden; the box after it is drawn instead. */
export const hiddenInput = 'peer sr-only';

/** Focus ring on the drawn box, from the hidden input. */
export const focusRing =
  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-line-accent';

/**
 * Box colors. Off: `surface` with a `line` stroke (`line-strong` on hover). On: filled with
 * `on-surface-accent` (via `currentColor`). Disabled: `surface-disabled` / `line-disabled`, and
 * `on-surface-disabled` when On.
 */
export const boxColors = (on: boolean, disabled?: boolean) =>
  on
    ? clsx('border-current bg-current', disabled ? 'text-on-surface-disabled' : 'text-on-surface-accent')
    : disabled
      ? 'border-line-disabled bg-surface-disabled text-on-surface-disabled'
      : 'border-line bg-surface text-on-surface-muted group-hover/choice:border-line-strong';
