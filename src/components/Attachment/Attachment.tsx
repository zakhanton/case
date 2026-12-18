import {
  createContext,
  useContext,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type MouseEventHandler,
} from 'react';
import clsx from 'clsx';
import { ScrollShade, useScrollShades } from '../../lib/scrollShades';

/** `done` (default): stored. `uploading`: on its way, with a progress bar. `error`: failed, with the reason. */
export type AttachmentState = 'done' | 'uploading' | 'error';
export const attachmentStates: AttachmentState[] = ['done', 'uploading', 'error'];
/** `m` (default): two text lines. `s`: one line, for dense lists. */
export type AttachmentSize = 's' | 'm';
export const attachmentSizes: AttachmentSize[] = ['s', 'm'];
/** `horizontal` (default): media beside the text. `vertical`: an image preview above the text. */
export type AttachmentOrientation = 'horizontal' | 'vertical';
export const attachmentOrientations: AttachmentOrientation[] = ['horizontal', 'vertical'];

interface Ctx {
  state: AttachmentState;
  size: AttachmentSize;
  orientation: AttachmentOrientation;
}
const AttachmentContext = createContext<Ctx>({ state: 'done', size: 'm', orientation: 'horizontal' });

export interface AttachmentProps extends HTMLAttributes<HTMLDivElement> {
  state?: AttachmentState;
  size?: AttachmentSize;
  orientation?: AttachmentOrientation;
  /** Upload progress, 0–100, while `uploading`. Shown as a bar along the bottom edge. */
  progress?: number;
}

const horizontal: Record<AttachmentSize, string> = {
  m: 'h-height3 gap-l px-l',
  s: 'h-height2 gap-m px-m',
};

/**
 * A file or image: media, name, details and actions on a `surface` card with a `line` stroke
 * (`line-danger` on error). Used in the message input, inside messages and in upload lists.
 * Based on shadcn/ui Attachment.
 */
export function Attachment({
  state = 'done',
  size = 'm',
  orientation = 'horizontal',
  progress,
  className,
  children,
  ...rest
}: AttachmentProps) {
  const vertical = orientation === 'vertical';
  return (
    <div
      data-slot="attachment"
      data-state={state}
      aria-busy={state === 'uploading' || undefined}
      {...rest}
      className={clsx(
        'group/attachment relative flex shrink-0 overflow-hidden rounded-lg border bg-surface text-on-surface transition-colors',
        state === 'error' ? 'border-line-danger' : 'border-line',
        // A trigger makes the whole card clickable.
        'has-[[data-slot=attachment-trigger]]:hover:bg-ghost-hover has-[[data-slot=attachment-trigger]:active]:bg-ghost-pressed',
        vertical ? 'w-40 flex-col' : clsx('w-width15 max-w-full items-center', horizontal[size]),
        className,
      )}
    >
      <AttachmentContext.Provider value={{ state, size, orientation }}>{children}</AttachmentContext.Provider>
      {state === 'uploading' && progress !== undefined && (
        <progress
          value={Math.min(100, Math.max(0, progress))}
          max={100}
          aria-label="Upload progress"
          className={clsx(
            'absolute inset-x-0 bottom-0 block h-xs w-full appearance-none border-0 bg-surface-muted',
            '[&::-webkit-progress-bar]:bg-surface-muted [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:bg-accent',
          )}
        />
      )}
    </div>
  );
}

export interface AttachmentMediaProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `icon` (default): a tile with a 16px `Icon` (`file-dock` for documents, `img-box` for images).
   * `image`: an `Image` preview (cropped to fill; its placeholder while there is no picture).
   */
  variant?: 'icon' | 'image';
}

/**
 * Leading media. Horizontal: a `height2` (32px) tile (`height1-5` in size `s`), `rounded-sm`.
 * Vertical: an image preview across the card, `h-28` (112px). On error the icon is `on-surface-danger`.
 */
export function AttachmentMedia({ variant = 'icon', className, ...rest }: AttachmentMediaProps) {
  const { state, size, orientation } = useContext(AttachmentContext);
  const vertical = orientation === 'vertical';
  return (
    <div
      data-slot="attachment-media"
      {...rest}
      className={clsx(
        'flex shrink-0 items-center justify-center overflow-hidden bg-surface-muted',
        vertical
          ? 'h-28 w-full border-b border-line'
          : clsx('rounded-sm', size === 'm' ? 'size-height2' : 'size-height1-5'),
        variant === 'icon' && !vertical && 'border border-line',
        state === 'error' ? 'text-on-surface-danger' : 'text-on-surface-muted',
        variant === 'image' && '[&>[data-slot=image]]:size-full',
        // Across a vertical card the media slot is the frame: the image has no radius or stroke of its own.
        variant === 'image' && vertical && '[&>[data-slot=image]]:rounded-none [&>[data-slot=image]]:border-0',
        state === 'uploading' && variant === 'image' && 'opacity-50',
        className,
      )}
    />
  );
}

/** Text column: title and description. Takes the free width. */
export function AttachmentContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const { size, orientation } = useContext(AttachmentContext);
  return (
    <div
      data-slot="attachment-content"
      {...rest}
      className={clsx(
        'flex min-w-0 flex-1',
        size === 's' ? 'items-baseline gap-m' : 'flex-col',
        orientation === 'vertical' && 'px-l py-m',
        className,
      )}
    />
  );
}

/** File name: Body M (Body S in size `s`), one line, truncated. `on-surface-muted` while uploading. */
export function AttachmentTitle({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  const { size, state } = useContext(AttachmentContext);
  return (
    <span
      data-slot="attachment-title"
      {...rest}
      className={clsx(
        'min-w-0 truncate',
        size === 's' ? 'text-body-s' : 'text-body-m',
        state === 'uploading' && 'text-on-surface-muted',
        className,
      )}
    />
  );
}

/**
 * Details: Body S, `on-surface-muted`, one line ("PDF · 2.4 MB", "Uploading · 64%").
 * On error it is the reason in `on-surface-danger` ("File is over 25 MB"), so the error is not told by color alone.
 */
export function AttachmentDescription({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  const { state } = useContext(AttachmentContext);
  return (
    <span
      data-slot="attachment-description"
      {...rest}
      className={clsx(
        'min-w-0 shrink-0 truncate text-body-s',
        state === 'error' ? 'text-on-surface-danger' : 'text-on-surface-muted',
        className,
      )}
    />
  );
}

/**
 * Trailing ghost `xs` `IconButton`s: remove, retry, download. Sit above an `AttachmentTrigger`.
 * On a vertical card they float in the top right corner of the image as `outline` `xs` `IconButton`s.
 */
export function AttachmentActions({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const { orientation } = useContext(AttachmentContext);
  return (
    <div
      data-slot="attachment-actions"
      {...rest}
      className={clsx(
        'z-10 flex shrink-0 items-center gap-xs',
        orientation === 'vertical' ? 'absolute top-s right-s' : 'relative',
        className,
      )}
    />
  );
}

export interface AttachmentTriggerProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** What opening it does, e.g. "Open lease-agreement.pdf". */
  'aria-label': string;
}

/**
 * Makes the whole card open the file: an invisible link over the card (or a button without `href`),
 * under the actions. The card then gets `ghost-hover` and `ghost-pressed` backgrounds.
 */
export function AttachmentTrigger({ href, className, onClick, ...rest }: AttachmentTriggerProps) {
  const classes = clsx(
    'absolute inset-0 rounded-lg outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-accent',
    'cursor-pointer',
    className,
  );
  if (href) return <a data-slot="attachment-trigger" href={href} onClick={onClick} {...rest} className={classes} />;
  return (
    <button
      type="button"
      data-slot="attachment-trigger"
      aria-label={rest['aria-label']}
      onClick={onClick as unknown as MouseEventHandler<HTMLButtonElement>}
      className={classes}
    />
  );
}

export interface AttachmentGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** `row` (default): one line that scrolls sideways, with edge shades. `wrap`: wraps onto more lines. */
  layout?: 'row' | 'wrap';
}

/** A set of attachments, `gap-l` apart: one scrolling row (message input) or wrapping (inside a message). */
export function AttachmentGroup({ layout = 'row', className, children, ...rest }: AttachmentGroupProps) {
  const { ref, shades, update } = useScrollShades('x');
  if (layout === 'wrap') {
    return (
      <div data-slot="attachment-group" role="group" {...rest} className={clsx('flex flex-wrap gap-l', className)}>
        {children}
      </div>
    );
  }
  return (
    <div className={clsx('relative min-w-0', className)}>
      <div
        ref={ref}
        onScroll={update}
        data-slot="attachment-group"
        role="group"
        {...rest}
        className="flex snap-x gap-l overflow-x-auto scrollbar-none [&>*]:snap-start"
      >
        {children}
      </div>
      <ScrollShade edge="left" show={shades.start} className="from-surface" />
      <ScrollShade edge="right" show={shades.end} className="from-surface" />
    </div>
  );
}
