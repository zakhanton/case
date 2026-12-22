import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

export type SkeletonShape = 'block' | 'circle';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  /** `block` (default): rounded rectangle for text, buttons, cards and charts. `circle`: avatars and round icons. */
  shape?: SkeletonShape;
  /**
   * Content the skeleton stands for, when it is known (the previous value while a new one loads): it is hidden and gives
   * the skeleton its exact size. Block only.
   */
  children?: ReactNode;
}

/**
 * Placeholder for content that is still loading: a pulsing `surface-muted` shape. Give it the size of what it
 * stands for with size tokens (`h-height2 w-width15`, `size-height2`) or fractions (`w-1/2`), or wrap the content itself.
 */
export function Skeleton({ shape = 'block', className, children, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      {...rest}
      className={clsx('shrink-0 animate-pulse bg-surface-muted', shape === 'circle' ? 'rounded-full' : children ? 'inline-block w-fit rounded-sm align-middle' : 'rounded-md', className)}
    >
      {children && <span className="invisible">{children}</span>}
    </div>
  );
}

export type SkeletonTextStyle = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'body-l' | 'body-m' | 'body-s' | 'caps' | 'caption';

const textStyles: Record<SkeletonTextStyle, string> = {
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
  h4: 'text-h4',
  h5: 'text-h5',
  'body-l': 'text-body-l',
  'body-m': 'text-body-m',
  'body-s': 'text-body-s',
  caps: 'text-caps',
  caption: 'text-caption',
};

export interface SkeletonTextProps extends HTMLAttributes<HTMLDivElement> {
  /** Number of lines. Default 1. With more than one, the last line is shorter. */
  lines?: number;
  /** Text style the placeholder stands for: each line is as tall as its line height. Default `body-m`. */
  textStyle?: SkeletonTextStyle;
}

/**
 * Placeholder for text: one bar per line, each line as tall as the text style's line height, so the layout
 * does not move when the text arrives. Set the width of a single line with `className` (`w-1/2`).
 */
export function SkeletonText({ lines = 1, textStyle = 'body-m', className, ...rest }: SkeletonTextProps) {
  return (
    <div aria-hidden="true" data-slot="skeleton-text" {...rest} className={clsx('flex flex-col', textStyles[textStyle], className)}>
      {Array.from({ length: lines }, (_, i) => (
        <div key={i} className="flex h-lh items-center">
          <Skeleton className={clsx('h-3/5 rounded-sm', lines > 1 && i === lines - 1 ? 'w-3/5' : 'w-full')} />
        </div>
      ))}
    </div>
  );
}
