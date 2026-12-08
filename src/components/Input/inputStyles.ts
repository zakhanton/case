import type { LabelSize } from '../Label';

export type InputSize = 's' | 'm' | 'l';
export const inputSizes: InputSize[] = ['s', 'm', 'l'];

/** Heights follow Button. Padding, gap, text and icons are the same for every size. */
export const heightClasses: Record<InputSize, string> = {
  s: 'h-height1-5',
  m: 'h-height2',
  l: 'h-height3',
};

/** Only `l` inputs take the `m` label; `s` and `m` inputs take the `s` label. */
export const labelSizeFor = (size: InputSize): LabelSize => (size === 'l' ? 'm' : 's');

export const boxBase =
  'flex w-full items-center gap-l rounded-md border px-l text-body-m transition-colors';

/** Stroke by state. `active`: a SelectInput with its list open. Error keeps `line-danger` on hover and focus. */
export const boxState = ({ error, disabled, active }: { error?: boolean; disabled?: boolean; active?: boolean }) =>
  disabled
    ? 'cursor-not-allowed border-line-disabled bg-surface-disabled text-on-surface-disabled'
    : error
      ? 'border-line-danger bg-surface text-on-surface'
      : active
        ? 'border-line-accent bg-surface text-on-surface'
        : 'border-line bg-surface text-on-surface hover:not-focus-within:not-focus-visible:border-line-strong focus-within:border-line-accent focus-visible:border-line-accent';
