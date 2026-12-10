import { useContext, type ButtonHTMLAttributes } from 'react';
import clsx from 'clsx';
import { Icon, type IconName, type IconSize } from '../Icon';
import { Dot } from './Dot';
import {
  ButtonGroupContext,
  base,
  segmentClasses,
  toggleOnClasses,
  variantClasses,
  type ButtonDotColor,
  type ButtonVariant,
  type IconButtonSize,
} from './buttonStyles';

export type { IconButtonSize } from './buttonStyles';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** The only content: one icon, by name from the Icons tab. */
  icon: IconName;
  /** Accessible name (there is no visible label). Also shown as the tooltip. */
  label: string;
  /** Semantic color set. Defaults to `outline`. */
  variant?: ButtonVariant;
  /** Always square: `xs` 20px, `s` 24px, `m` 32px (default), `l` 48px. */
  size?: IconButtonSize;
  /** Colored dot on the top right corner, over the edge. `true` uses `danger`. */
  dot?: boolean | ButtonDotColor;
  /** Makes an `outline` icon button a toggle: `false` Off, `true` On. Sets `aria-pressed`. */
  pressed?: boolean;
  /**
   * Full radius (`rounded-full`) instead of `rounded-md`. Only for the close button inside a round
   * countdown ring (`Toast`); ignored in a `ButtonGroup`.
   */
  round?: boolean;
}

const sizes: Record<IconButtonSize, { box: string; icon: IconSize }> = {
  xs: { box: 'size-height1-25', icon: 12 },
  s: { box: 'size-height1-5', icon: 16 },
  m: { box: 'size-height2', icon: 16 },
  l: { box: 'size-height3', icon: 20 },
};

/** Square button with one icon and no label. */
export function IconButton({
  icon,
  label,
  variant: variantProp = 'outline',
  size: sizeProp,
  dot,
  pressed,
  round,
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  const group = useContext(ButtonGroupContext);
  const variant = group ? 'outline' : variantProp;
  const size = sizeProp ?? group?.size ?? 'm';
  const isToggle = variant === 'outline' && pressed !== undefined;
  const { box, icon: iconSize } = sizes[size];

  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={isToggle ? pressed : undefined}
      className={clsx(
        base,
        round && !group ? 'rounded-full' : 'rounded-md',
        box,
        isToggle && pressed ? toggleOnClasses : variantClasses[variant],
        group && segmentClasses,
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={iconSize} />
      <Dot dot={dot} />
    </button>
  );
}
