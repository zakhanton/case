import {
  Children,
  createContext,
  Fragment,
  isValidElement,
  useContext,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import clsx from 'clsx';
import { Badge } from '../Badge';
import { Mention } from '../Mention';

/** `start`: someone else's message (left, with avatar). `end`: your own message (right, no avatar). */
export type MessageAlign = 'start' | 'end';
export const messageAligns: MessageAlign[] = ['start', 'end'];

const AlignContext = createContext<MessageAlign>('start');

export interface MessageProps extends HTMLAttributes<HTMLDivElement> {
  /** `start` (default): a message from someone else. `end`: your own message. */
  align?: MessageAlign;
}

/**
 * One message row: avatar, then the content column (header, bubble, reactions, footer), then the hover actions.
 * Own messages (`align="end"`) are mirrored to the right. Based on shadcn/ui Message.
 */
export function Message({ align = 'start', className, children, ...rest }: MessageProps) {
  return (
    <div
      data-slot="message"
      data-align={align}
      {...rest}
      className={clsx('group/message flex w-full items-end gap-l', align === 'end' && 'flex-row-reverse', className)}
    >
      <AlignContext.Provider value={align}>{children}</AlignContext.Provider>
    </div>
  );
}

/**
 * Avatar slot, at the bottom of the message (lined up with the bubble, above a footer or reactions).
 * Holds an `Avatar` size `m`. Leave it empty on earlier messages of a group so their bubbles line up.
 * Own messages have no avatar slot.
 */
export function MessageAvatar({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="message-avatar"
      {...rest}
      className={clsx(
        'flex w-height2 shrink-0',
        // Line up with the bubble, not with the reactions or footer under it (their line + gap-s).
        'group-has-[[data-slot=message-reactions]]/message:mb-height1-5 group-has-[[data-slot=message-footer]]/message:mb-height1-25',
        className,
      )}
    />
  );
}

/** Column with the header, bubble, reactions and footer. Fits its content, up to 80% of the row. */
export function MessageContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const align = useContext(AlignContext);
  return (
    <div
      data-slot="message-content"
      {...rest}
      className={clsx(
        'flex max-w-4/5 min-w-0 flex-col gap-s',
        align === 'end' ? 'items-end' : 'items-start',
        className,
      )}
    />
  );
}

export interface MessageHeaderProps extends HTMLAttributes<HTMLDivElement> {
  /** Sender name: Body S medium. Leave out on your own messages. */
  name?: ReactNode;
  /** Time: Body S, `on-surface-muted` ("10:24", "Yesterday 16:02"). */
  time?: ReactNode;
}

/** Line above the bubble: sender name and time. Only on the first message of a group. */
export function MessageHeader({ name, time, className, children, ...rest }: MessageHeaderProps) {
  return (
    <div data-slot="message-header" {...rest} className={clsx('flex items-baseline gap-m px-s text-body-s', className)}>
      {name && <span className="font-medium text-on-surface">{name}</span>}
      {time && <span className="text-on-surface-muted">{time}</span>}
      {children}
    </div>
  );
}

/** Line under the bubble: Body S, `on-surface-muted`. "Edited", "Seen by 3", or a send error with a retry action. */
export function MessageFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="message-footer"
      {...rest}
      className={clsx('flex items-center gap-m px-s text-body-s text-on-surface-muted', className)}
    />
  );
}

/**
 * Hover actions next to the bubble: ghost `xs` `IconButton`s (react, reply, more) in an outlined pill.
 * Hidden until the message is hovered or one of the buttons has focus.
 */
export function MessageActions({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="message-actions"
      role="toolbar"
      {...rest}
      className={clsx(
        'flex shrink-0 items-center gap-xs self-center rounded-lg border border-line bg-surface p-xs shadow-sm',
        'opacity-0 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100',
        className,
      )}
    />
  );
}

/** Consecutive messages from one sender: `gap-s` between them. Separate groups with the list's `gap-xxl`. */
export function MessageGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="message-group" {...rest} className={clsx('flex flex-col gap-s', className)} />;
}

/**
 * `muted` (default): messages from others, `surface-muted`.
 * `accent`: your own messages, `surface-accent`.
 * `outline`: rich content (attachments, a shared record), `surface` with a `line` stroke.
 * `danger`: a message that failed to send, `surface-danger` with a `line-danger` stroke.
 */
export type BubbleVariant = 'muted' | 'accent' | 'outline' | 'danger';
export const bubbleVariants: BubbleVariant[] = ['muted', 'accent', 'outline', 'danger'];

const bubbleLooks: Record<BubbleVariant, string> = {
  muted: 'bg-surface-muted',
  accent: 'bg-surface-accent',
  outline: 'border border-line bg-surface',
  danger: 'border border-line-danger bg-surface-danger',
};

export interface BubbleProps extends HTMLAttributes<HTMLDivElement> {
  /** Look. Default `accent` for own messages (`align="end"`), `muted` for the others. */
  variant?: BubbleVariant;
}

/**
 * The message surface: Body M text, `rounded-xl` with a small corner towards the sender (`rounded-sm`
 * bottom left, or bottom right on own messages). Text wraps; mentions, a quote and attachments go inside, `gap-l` apart
 * (each run of text and mentions becomes one paragraph).
 */
const inlineTags = new Set(['span', 'strong', 'em', 'b', 'i', 'a', 'code', 'br']);

/** Text, mentions and other inline content; everything else (quote, attachments, paragraphs) is a block. */
function isInline(node: ReactNode) {
  if (typeof node === 'string' || typeof node === 'number') return true;
  if (!isValidElement(node)) return false;
  return (
    node.type === Fragment || node.type === Mention || (typeof node.type === 'string' && inlineTags.has(node.type))
  );
}

/** Wraps each run of inline children in a paragraph, so text with mentions flows as one paragraph between blocks. */
function paragraphs(children: ReactNode) {
  const out: ReactNode[] = [];
  let run: ReactNode[] = [];
  const flush = () => {
    if (run.length) out.push(<p key={`p${out.length}`}>{run}</p>);
    run = [];
  };
  Children.toArray(children).forEach((child) => {
    if (isInline(child)) run.push(child);
    else {
      flush();
      out.push(child);
    }
  });
  flush();
  return out;
}

export function Bubble({ variant, className, children, ...rest }: BubbleProps) {
  const align = useContext(AlignContext);
  const look = variant ?? (align === 'end' ? 'accent' : 'muted');
  return (
    <div
      data-slot="bubble"
      data-variant={look}
      {...rest}
      className={clsx(
        'flex max-w-full min-w-0 flex-col gap-l rounded-xl px-xl py-l text-body-m break-words whitespace-pre-wrap text-on-surface',
        align === 'end' ? 'rounded-br-sm' : 'rounded-bl-sm',
        bubbleLooks[look],
        className,
      )}
    >
      {paragraphs(children)}
    </div>
  );
}

export interface MessageQuoteProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Author of the quoted message. */
  name: ReactNode;
  /** Quoted text: one line, truncated. */
  children: ReactNode;
}

/** The message this one replies to, at the top of the bubble: author and one truncated line, `line-strong` bar on the left. */
export function MessageQuote({ name, className, children, ...rest }: MessageQuoteProps) {
  return (
    <div
      data-slot="message-quote"
      {...rest}
      className={clsx(
        'flex min-w-0 flex-col border-l-2 border-line-strong pl-l text-body-s whitespace-normal',
        className,
      )}
    >
      <span className="font-medium text-on-surface">{name}</span>
      <span className="truncate text-on-surface-muted">{children}</span>
    </div>
  );
}

/** Row of `Reaction`s under the bubble, with an optional add-reaction ghost `xs` `IconButton` at the end. */
export function MessageReactions({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      data-slot="message-reactions"
      role="group"
      aria-label="Reactions"
      {...rest}
      className={clsx('flex flex-wrap items-center gap-s', className)}
    />
  );
}

export interface ReactionProps {
  /** The emoji. */
  emoji: string;
  /** How many people reacted with it. */
  count: number;
  /** You reacted with it: `accent-muted`; otherwise `outline`. */
  selected?: boolean;
  /** Toggles your reaction. */
  onClick?: () => void;
  className?: string;
}

/** One reaction: an `xs` `Badge` with the emoji and the count. `accent-muted` when you reacted, `outline` otherwise. */
export function Reaction({ emoji, count, selected = false, onClick, className }: ReactionProps) {
  return (
    <Badge
      size="xs"
      label={`${emoji} ${count}`}
      variant={selected ? 'accent-muted' : 'outline'}
      interactive={Boolean(onClick)}
      onClick={onClick}
      aria-pressed={onClick ? selected : undefined}
      aria-label={`${emoji} ${count}${selected ? ', including you' : ''}`}
      className={className}
    />
  );
}

/** `default`: a day ("Today", "Monday, 8 December"). `unread`: where new messages start ("New messages"). */
export type MessageSeparatorVariant = 'default' | 'unread';

export interface MessageSeparatorProps extends HTMLAttributes<HTMLDivElement> {
  variant?: MessageSeparatorVariant;
}

/**
 * Divider between messages, with a centered Body S label: a day (`line`, `on-surface-muted`) or the first
 * unread message (`unread`: `line-accent`, `on-surface-accent`).
 */
export function MessageSeparator({ variant = 'default', className, children, ...rest }: MessageSeparatorProps) {
  const unread = variant === 'unread';
  return (
    <div
      data-slot="message-separator"
      role="separator"
      {...rest}
      className={clsx(
        'flex w-full items-center gap-l text-body-s',
        unread ? 'font-medium text-on-surface-accent' : 'text-on-surface-muted',
        className,
      )}
    >
      <span className={clsx('h-px flex-1', unread ? 'bg-line-accent' : 'bg-line')} />
      {children}
      <span className={clsx('h-px flex-1', unread ? 'bg-line-accent' : 'bg-line')} />
    </div>
  );
}
