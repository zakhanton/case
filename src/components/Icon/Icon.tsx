import type { SVGAttributes } from 'react';
import clsx from 'clsx';
import { icons, type IconName } from './icons.generated';

export type { IconName } from './icons.generated';
export { iconNames } from './icons.generated';

export type IconSize = 12 | 16 | 20 | 24 | 32;

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
  /** Icon name, as listed on the Icons tab of the homepage (e.g. `search`). Use the regular style (no suffix) by default.. */
  name: IconName;
  /** Size in px. Defaults to 16. A wide icon (`logo-full`) takes it as its height. */
  size?: IconSize;
  /**
   * Accessible name. Leave empty for decorative icons next to text (they are hidden
   * from screen readers); set it when the icon is the only content, e.g. an icon button.
   */
  label?: string;
}

// Semantic heights from src/tokens/sizes.json; 12 is the 4px-scale primitive.
const sizes: Record<IconSize, string> = {
  12: 'size-3',
  16: 'size-height1',
  20: 'size-height1-25',
  24: 'size-height1-5',
  32: 'size-height2',
};

// A wide icon (non-square viewBox, `logo-full`) gets the height only; its width follows the drawing.
const heights: Record<IconSize, string> = {
  12: 'h-3',
  16: 'h-height1',
  20: 'h-height1-25',
  24: 'h-height1-5',
  32: 'h-height2',
};

export function Icon({ name, size = 16, label, className, ...rest }: IconProps) {
  const entry = icons[name];
  if (!entry) return null;
  const [viewBox, body] = typeof entry === 'string' ? ['0 0 24 24', entry] : entry;
  const [, , w, h] = viewBox.split(' ').map(Number);
  const box = w === h ? sizes[size] : [heights[size], 'w-auto'];
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      className={clsx('inline-block shrink-0', box, className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      // Icon bodies are generated from src/icons/svg by scripts/build-icons.mjs.
      dangerouslySetInnerHTML={{ __html: body }}
      {...rest}
    />
  );
}
