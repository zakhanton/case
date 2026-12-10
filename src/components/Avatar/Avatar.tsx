import { useEffect, useState, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import { Icon, type IconSize } from '../Icon';

/** `xs` height1-25 (20px), `s` height1-5 (24px), `m` height2 (32px). */
export type AvatarSize = 'xs' | 's' | 'm';
export const avatarSizes: AvatarSize[] = ['xs', 's', 'm'];

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  /** Full name of the person. Gives the initials and the accessible name. */
  name?: string;
  /** Photo URL. Cropped to fill the circle; while it is missing or fails to load, the initials show. */
  src?: string;
  /** `xs` 20px, `s` 24px, `m` 32px (default). */
  size?: AvatarSize;
}

const sizes: Record<AvatarSize, { box: string; text: string; icon: IconSize }> = {
  xs: { box: 'size-height1-25', text: 'text-caption', icon: 12 },
  s: { box: 'size-height1-5', text: 'text-body-s font-medium', icon: 16 },
  m: { box: 'size-height2', text: 'text-body-m font-medium', icon: 20 },
};

/** Up to two initials: first letters of the first and last word ("Anna Lee Park" → "AP"). */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

/**
 * A person: photo, or initials when there is no photo, or a `user` icon when there is no name either.
 * Round, `accent-muted` background.
 */
export function Avatar({ name, src, size = 'm', className, ...rest }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const s = sizes[size];
  const letters = name ? initials(name) : '';
  const showImage = src && !failed;
  return (
    <span
      data-slot="avatar"
      role="img"
      aria-label={name}
      aria-hidden={name ? undefined : true}
      {...rest}
      className={clsx(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-muted text-on-accent-muted select-none',
        s.box,
        className,
      )}
    >
      {showImage ? (
        <img src={src} alt="" className="size-full object-cover" onError={() => setFailed(true)} />
      ) : letters ? (
        <span aria-hidden className={s.text}>
          {letters}
        </span>
      ) : (
        <Icon name="user" size={s.icon} />
      )}
    </span>
  );
}
