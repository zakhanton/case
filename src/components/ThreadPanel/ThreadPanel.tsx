import type { ReactNode, Ref } from 'react';
import { Container } from '../Container';
import { PanelHeader } from '../Header';
import { MessageScroller, type MessageScrollerHandle } from '../MessageScroller';

export interface ThreadPanelProps {
  /** Title, Title Case: "Comments", "Discussion". */
  title: string;
  /** Optional line under the title: what the thread is about ("Harbor Point Plaza · Q3 rent roll"). */
  subtitle?: string;
  /** Messages: `MessageGroup`s, `Message`s and `MessageSeparator`s, oldest first. An `Empty` while there are none. */
  children?: ReactNode;
  /** The `MessageInput` under the messages. Leave out for a read-only thread. */
  input?: ReactNode;
  /** Ghost `s` icon button in the header, before close (e.g. more actions). */
  action?: ReactNode;
  /** `m` (default) width30 (480px) or `l` width40 (640px). */
  size?: 'm' | 'l';
  /** Shown while `true`. Default `true`. */
  open?: boolean;
  /** Called by the close button and Escape. */
  onClose?: () => void;
  /** Render in place (docs, a page column) instead of fixed over the right side. */
  inline?: boolean;
  /** Handle of the `MessageScroller`, to scroll to the newest message after sending. */
  scrollerRef?: Ref<MessageScrollerHandle>;
  /** Accessible name of the message list. Default "Messages". */
  label?: string;
  className?: string;
}

/**
 * A thread of messages in a drawer: `PanelHeader` (title, subtitle, close), a `MessageScroller` with the
 * messages, and the `MessageInput` at the bottom. Person-to-person comments on an asset, report or task.
 */
export function ThreadPanel({
  title,
  subtitle,
  children,
  input,
  action,
  size = 'm',
  open = true,
  onClose,
  inline,
  scrollerRef,
  label,
  className,
}: ThreadPanelProps) {
  return (
    <Container
      variant="drawer"
      size={size}
      open={open}
      onClose={onClose}
      inline={inline}
      scroll={false}
      aria-label={title}
      className={className}
      header={<PanelHeader title={title} subtitle={subtitle} onClose={onClose} action={action} />}
      footer={input && <div className="shrink-0 px-xxl pt-s pb-xxl">{input}</div>}
    >
      <MessageScroller ref={scrollerRef} label={label}>
        {children}
      </MessageScroller>
    </Container>
  );
}
