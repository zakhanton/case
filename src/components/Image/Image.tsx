import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import clsx from 'clsx';
import { Icon, type IconName, type IconSize } from '../Icon';

export type ImagePlaceholder = 'image' | 'asset';
export const imagePlaceholders: ImagePlaceholder[] = ['image', 'asset'];

/** Placeholder icon per kind of picture: `building` for asset photos, `img-box-off` (a crossed-out image) for any other image. */
const placeholderIcons: Record<ImagePlaceholder, IconName> = {
  image: 'img-box-off',
  asset: 'building',
};

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'placeholder'> {
  /** Picture URL. Without it, or when it fails to load, the placeholder shows. */
  src?: string;
  /** Text alternative. Leave empty (default) when the text next to the image already names it. */
  alt?: string;
  /** What the picture is, for the placeholder icon: `image` (default, `img-box-off`) or `asset` (an asset or unit photo, `building`). */
  placeholder?: ImagePlaceholder;
  /** Placeholder icon size. Default 16; 12 for frames under 24px, 24 for frames of 48px and more. */
  iconSize?: IconSize;
}

/**
 * A picture cropped to fill its frame, `rounded-sm`. Without a picture (no `src`, or it fails to load) it shows a
 * placeholder: `surface-muted` with a 1px `line` stroke and an `on-surface-muted` icon for the kind of picture.
 * Set the frame size with size tokens in `className` (`size-height2`, `h-height3 w-height4`).
 */
export function Image({ src, alt = '', placeholder = 'image', iconSize = 16, className, onError, ...rest }: ImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <span
        data-slot="image"
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={clsx(
          'inline-flex shrink-0 items-center justify-center rounded-sm border border-line bg-surface-muted text-on-surface-muted',
          className,
        )}
      >
        <Icon name={placeholderIcons[placeholder]} size={iconSize} />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      {...rest}
      data-slot="image"
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      className={clsx('shrink-0 rounded-sm bg-surface-muted object-cover', className)}
    />
  );
}
