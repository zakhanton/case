import { useContext, type ButtonHTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { Icon, type IconName } from '../Icon';
import { Shortcut, ShortcutGroup } from '../Shortcut';
import { Dot } from './Dot';
import {
  ButtonGroupContext,
  base,
  segmentClasses,
  toggleOnClasses,
  variantClasses,
  type ButtonDotColor,
  type ButtonSize,
  type ButtonVariant,
} from './buttonStyles';

export type { ButtonDotColor, ButtonSize, ButtonVariant } from './buttonStyles';
export { buttonDotColors, buttonVariants } from './buttonStyles';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Label. A plain label is the default button; add the other slots only when asked. */
  children: ReactNode;
  /** Semantic color set. Defaults to `outline`. */
  variant?: ButtonVariant;
  /** `s` 24px, `m` 32px (default), `l` 48px. Extra small (`xs`) is for IconButton only. */
  size?: ButtonSize;
  /** Icon before the label, by name from the Icons tab. */
  leadingIcon?: IconName;
  /** Keyboard shortcut after the label: one key (`'K'`) or a combination (`['⌘', 'K']`). */
  shortcut?: string | string[];
  /** Counter badge after the label (and shortcut). */
  counter?: number;
  /** Icon after everything else, by name from the Icons tab. */
  trailingIcon?: IconName;
  /** Colored dot on the top right corner, over the edge. `true` uses `danger`. */
  dot?: boolean | ButtonDotColor;
  /**
   * Makes an `outline` button a toggle button: `false` is Off, `true` is On (`secondary` colors,
   * same `line` stroke). Sets `aria-pressed`. Ignored for other variants.
   */
  pressed?: boolean;
  /** Stretch to the width of the container. */
  fullWidth?: boolean;
}

/**
 * Filled variants. The `secondary` counter (a light tint with dark text) disappears on them, so their counter is an
 * `outline` badge, like the count in a `FloatingFooter`.
 */
const filled: ButtonVariant[] = ['primary', 'accent', 'success', 'warning', 'danger', 'discovery'];

const sizes: Record<ButtonSize, { box: string; icon: 16 | 20; shortcut: 'xxs' | 'xs' | 's'; counter: 'xxs' | 'xs' | 's' }> = {
  s: { box: 'h-height1-5 px-l gap-s text-body-s', icon: 16, shortcut: 'xxs', counter: 'xxs' },
  m: { box: 'h-height2 px-xl gap-l text-body-m', icon: 16, shortcut: 'xs', counter: 'xs' },
  l: { box: 'h-height3 px-xxl gap-l text-body-l', icon: 20, shortcut: 's', counter: 's' },
};

export function Button({
  variant: variantProp = 'outline',
  size: sizeProp,
  leadingIcon,
  shortcut,
  counter,
  trailingIcon,
  dot,
  pressed,
  fullWidth = false,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const group = useContext(ButtonGroupContext);
  const variant = group ? 'outline' : variantProp;
  const size = sizeProp ?? group?.size ?? 'm';
  const isToggle = variant === 'outline' && pressed !== undefined;
  const { box, icon, shortcut: shortcutSize, counter: counterSize } = sizes[size];
  const keys = shortcut === undefined ? [] : Array.isArray(shortcut) ? shortcut : [shortcut];

  return (
    <button
      type={type}
      aria-pressed={isToggle ? pressed : undefined}
      className={clsx(
        base,
        'rounded-md',
        box,
        isToggle && pressed ? toggleOnClasses : variantClasses[variant],
        group && segmentClasses,
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {leadingIcon && <Icon name={leadingIcon} size={icon} />}
      {children}
      {keys.length === 1 && <Shortcut size={shortcutSize}>{keys[0]}</Shortcut>}
      {keys.length > 1 && (
        <ShortcutGroup>
          {keys.map((key, i) => (
            <Shortcut key={i} size={shortcutSize}>
              {key}
            </Shortcut>
          ))}
        </ShortcutGroup>
      )}
      {counter !== undefined &&
        (filled.includes(variant) ? (
          <Badge variant="outline" interactive={false} label={counter} size={counterSize} />
        ) : (
          <Badge counter label={counter} size={counterSize} />
        ))}
      {trailingIcon && <Icon name={trailingIcon} size={icon} />}
      <Dot dot={dot} />
    </button>
  );
}
