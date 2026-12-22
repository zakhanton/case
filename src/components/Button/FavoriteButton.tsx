import { IconButton, type IconButtonProps } from './IconButton';

export interface FavoriteButtonProps
  extends Omit<
    IconButtonProps,
    'icon' | 'label' | 'variant' | 'pressed' | 'dot' | 'round' | 'className' | 'onChange'
  > {
  /** On: the page is a favorite. */
  favorite: boolean;
  /** Called with the new state on click. */
  onChange?: (favorite: boolean) => void;
}

/**
 * Favorite toggle: a `ghost` `IconButton` with a star. On, the star is filled and takes the warning color
 * (`on-surface-warning`). The label says what a click does.
 */
export function FavoriteButton({ favorite, onChange, size = 's', onClick, ...rest }: FavoriteButtonProps) {
  return (
    <IconButton
      {...rest}
      icon={favorite ? 'star-fill' : 'star'}
      label={favorite ? 'Remove from Favorites' : 'Add to Favorites'}
      variant="ghost"
      size={size}
      // The color goes on the icon itself, so it stays while the button's hover and pressed colors apply.
      className={favorite ? '*:text-on-surface-warning' : undefined}
      onClick={(e) => {
        onClick?.(e);
        onChange?.(!favorite);
      }}
    />
  );
}
