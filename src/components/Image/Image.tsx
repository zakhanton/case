import { useEffect, useState, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import { Icon, type IconName, type IconSize } from '../Icon';

/**
 * `xs` height1-25 (20px), `s` height1-5 (24px), `m` height2 (32px): squares.
 * `l` height4 × height3 (64 × 48px): a landscape photo thumbnail.
 * `fill`: the parent's size and shape (a card's preview area); no radius or stroke of its own.
 */
export type ImageSize = 'xs' | 's' | 'm' | 'l' | 'fill';
export const imageSizes: ImageSize[] = ['xs', 's', 'm', 'l', 'fill'];

/** What the picture stands for, which picks the placeholder icon: `asset` (`home`) or any other `image` (`img-box-off`). */
export type ImagePlaceholder = 'image' | 'asset';
export const imagePlaceholders: ImagePlaceholder[] = ['image', 'asset'];

export interface ImageProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'placeholder'> {
  /** Photo URL. Cropped to fill. While it is missing or fails to load, the placeholder shows. */
  src?: string;
  /** Text alternative. Leave it out for a decorative picture next to its own text (a table row's name). */
  alt?: string;
  /** Default `m`. */
  size?: ImageSize;
  /** Placeholder icon while there is no photo: `asset` for asset (building) photos, `image` (default) for anything else. */
  placeholder?: ImagePlaceholder;
}

const sizes: Record<ImageSize, { box: string; icon: IconSize }> = {
  xs: { box: 'size-height1-25 rounded-sm', icon: 12 },
  s: { box: 'size-height1-5 rounded-sm', icon: 16 },
  m: { box: 'size-height2 rounded-sm', icon: 16 },
  l: { box: 'h-height3 w-height4 rounded-sm', icon: 24 },
  fill: { box: 'size-full', icon: 24 },
};

const placeholderIcons: Record<ImagePlaceholder, IconName> = { image: 'img-box-off', asset: 'home' };

/**
 * A photo, cropped to fill a fixed size, `rounded-sm`. Without a photo (or when it fails to load) a placeholder takes
 * its place: `surface-muted` with a 1px `line` stroke that follows the rounded corners, and a muted icon in the middle.
 */
export function Image({ src, alt, size = 'm', placeholder = 'image', className, ...rest }: ImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const s = sizes[size];
  const empty = !src || failed;
  return (
    <span
      data-slot="image"
      data-placeholder={empty ? placeholder : undefined}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      {...rest}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center overflow-hidden bg-surface-muted',
        s.box,
        empty && ['text-on-surface-muted', size !== 'fill' && 'border border-line'],
        className,
      )}
    >
      {empty ? (
        <Icon name={placeholderIcons[placeholder]} size={s.icon} />
      ) : (
        <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(true)} />
      )}
    </span>
  );
}
