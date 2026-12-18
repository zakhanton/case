import { useEffect, useState, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import { Icon, type IconName, type IconSize } from '../Icon';

/**
 * `xs` 20px, `s` 24px, `m` 32px square, `l` 64 × 48px. `fill`: fills its parent, which sets the size
 * and the frame (no stroke or radius of its own), as in `AttachmentMedia`.
 */
export type ImageSize = 'xs' | 's' | 'm' | 'l' | 'fill';
export const imageSizes: ImageSize[] = ['xs', 's', 'm', 'l', 'fill'];

/** What the picture should show, for the placeholder icon: `asset` a building, `image` any other picture. */
export type ImagePlaceholder = 'asset' | 'image';
export const imagePlaceholders: ImagePlaceholder[] = ['asset', 'image'];

export interface ImageProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Photo URL. Cropped to fill. While it is missing or fails to load, the placeholder shows. */
  src?: string;
  /** Text alternative. Leave empty for a decorative picture next to its name (table rows, lists). */
  alt?: string;
  /** `xs` 20px, `s` 24px, `m` 32px (default), `l` 64 × 48px, `fill` the parent's size. */
  size?: ImageSize;
  /** Placeholder icon: `image` (default, a crossed-out picture) or `asset` (a building). */
  placeholder?: ImagePlaceholder;
}

const sizes: Record<ImageSize, { box: string; icon: IconSize }> = {
  xs: { box: 'size-height1-25', icon: 12 },
  s: { box: 'size-height1-5', icon: 12 },
  m: { box: 'size-height2', icon: 16 },
  l: { box: 'h-height3 w-height4', icon: 20 },
  fill: { box: 'size-full', icon: 24 },
};

const placeholderIcons: Record<ImagePlaceholder, IconName> = {
  asset: 'home',
  image: 'img-box-off',
};

/**
 * A photo (an asset, a unit, an upload), cropped to fill a `rounded-sm` frame with a 1px `line` stroke
 * on `surface-muted`. Without a photo it shows a placeholder icon in `on-surface-muted`.
 */
export function Image({ src, alt = '', size = 'm', placeholder = 'image', className, ...rest }: ImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const s = sizes[size];
  const showImage = src && !failed;

  return (
    <span
      data-slot="image"
      role={showImage ? undefined : alt ? 'img' : undefined}
      aria-label={showImage ? undefined : alt || undefined}
      aria-hidden={!showImage && !alt ? true : undefined}
      {...rest}
      className={clsx(
        // The stroke is the frame's border, so the photo sits inside it and the corners stay whole.
        'inline-flex shrink-0 items-center justify-center overflow-hidden bg-surface-muted text-on-surface-muted',
        size !== 'fill' && 'rounded-sm border border-line',
        s.box,
        className,
      )}
    >
      {showImage ? (
        <img src={src} alt={alt} className="size-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <Icon name={placeholderIcons[placeholder]} size={s.icon} />
      )}
    </span>
  );
}
