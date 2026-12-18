import { useEffect, useState, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import { Icon, type IconName, type IconSize } from '../Icon';

/** `xs` 20px, `s` 24px, `m` 32px square; `l` 64 × 48px landscape. */
export type ImageSize = 'xs' | 's' | 'm' | 'l';
export const imageSizes: ImageSize[] = ['xs', 's', 'm', 'l'];

/** What the picture stands for, shown as an icon when there is no photo: `asset` (a property) or any other `image`. */
export type ImagePlaceholder = 'asset' | 'image';
export const imagePlaceholders: ImagePlaceholder[] = ['asset', 'image'];

export interface ImageProps extends HTMLAttributes<HTMLSpanElement> {
  /** Photo URL. Cropped to fill the frame. While it is missing or when it fails to load, the placeholder shows. */
  src?: string;
  /** What the photo shows, for screen readers. Leave empty when the text next to it already says it (a table row's name). */
  alt?: string;
  /** `xs` 20px, `s` 24px, `m` 32px (default) square; `l` 64 × 48px. */
  size?: ImageSize;
  /** Icon shown without a photo: `asset` (`home`, the Assets menu icon) for property photos, `image` (`img-alt`) for any other picture. Default `image`. */
  placeholder?: ImagePlaceholder;
}

const sizes: Record<ImageSize, { box: string; icon: IconSize }> = {
  xs: { box: 'size-height1-25', icon: 12 },
  s: { box: 'size-height1-5', icon: 16 },
  m: { box: 'size-height2', icon: 16 },
  l: { box: 'h-height3 w-height4', icon: 24 },
};

const placeholderIcons: Record<ImagePlaceholder, IconName> = { asset: 'home', image: 'img-alt' };

/**
 * A photo (an asset, a unit, a document preview) cropped to fill a `rounded-sm` frame. Without a photo, or when it
 * fails to load, the frame shows a placeholder: `surface-muted` with a 1px `line` stroke and an icon for what the
 * photo stands for.
 */
export function Image({ src, alt = '', size = 'm', placeholder = 'image', className, ...rest }: ImageProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const s = sizes[size];
  const showPhoto = !!src && !failed;
  return (
    <span
      data-slot="image"
      data-placeholder={showPhoto ? undefined : placeholder}
      role="img"
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      {...rest}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-sm bg-surface-muted',
        !showPhoto && 'border border-line text-on-surface-muted',
        s.box,
        className,
      )}
    >
      {showPhoto ? (
        <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(true)} />
      ) : (
        <Icon name={placeholderIcons[placeholder]} size={s.icon} />
      )}
    </span>
  );
}
