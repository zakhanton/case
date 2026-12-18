import { useEffect, useState, type HTMLAttributes, type ImgHTMLAttributes } from 'react';
import clsx from 'clsx';
import { Icon, type IconName, type IconSize } from '../Icon';

/**
 * `xs` height1-25 (20px), `s` height1-5 (24px), `m` height2 (32px) square; `l` 64 × 48px (width height4,
 * height height3); `fill` takes the whole box of its parent (a card preview).
 */
export type ImageSize = 'xs' | 's' | 'm' | 'l' | 'fill';
export const imageSizes: ImageSize[] = ['xs', 's', 'm', 'l', 'fill'];

/** What the picture would show: `asset` (a building, unit or property) or any other `image`. */
export type ImagePlaceholder = 'asset' | 'image';
export const imagePlaceholders: ImagePlaceholder[] = ['asset', 'image'];

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'placeholder'> {
  /** Picture URL. While it is missing or fails to load, the placeholder shows. */
  src?: string;
  /** Size. Default `m`. */
  size?: ImageSize;
  /**
   * Placeholder icon, shown without a picture: `asset` shows `building` (where an asset photo belongs),
   * `image` (default) shows `img-off`.
   */
  placeholder?: ImagePlaceholder;
}

const boxes: Record<ImageSize, string> = {
  xs: 'size-height1-25 rounded-sm',
  s: 'size-height1-5 rounded-sm',
  m: 'size-height2 rounded-sm',
  l: 'h-height3 w-height4 rounded-sm',
  fill: 'size-full',
};

const iconSizes: Record<ImageSize, IconSize> = { xs: 12, s: 16, m: 16, l: 20, fill: 24 };
const placeholderIcons: Record<ImagePlaceholder, IconName> = { asset: 'building', image: 'img-off' };

/**
 * A picture cropped to fill its box: an asset photo in a table or list, an image attachment preview.
 * Without a picture it shows a placeholder: `surface-muted` with a 1px `line` stroke and an icon.
 */
export function Image({
  src,
  size = 'm',
  placeholder = 'image',
  alt = '',
  className,
  onError,
  ...rest
}: ImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <span
        data-slot="image"
        {...(rest as HTMLAttributes<HTMLSpanElement>)}
        data-placeholder={placeholder}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={clsx(
          'inline-flex shrink-0 items-center justify-center bg-surface-muted text-on-surface-muted',
          // The stroke is an inset ring, so it follows the rounded corners. `fill` has none: its parent draws the frame.
          size !== 'fill' && 'ring-1 ring-line ring-inset',
          boxes[size],
          className,
        )}
      >
        <Icon name={placeholderIcons[placeholder]} size={iconSizes[size]} />
      </span>
    );
  }

  return (
    <img
      data-slot="image"
      src={src}
      alt={alt}
      {...rest}
      onError={(e) => {
        setFailed(true);
        onError?.(e);
      }}
      className={clsx('block shrink-0 object-cover', boxes[size], className)}
    />
  );
}
