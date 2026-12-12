import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type Ref,
} from 'react';
import clsx from 'clsx';
import { ScrollShade } from '../../lib/scrollShades';
import { Button } from '../Button';

/** Handle for scrolling from outside, e.g. after you send a message. */
export interface MessageScrollerHandle {
  /** Scrolls to the newest message and follows new ones again. */
  scrollToEnd: (behavior?: ScrollBehavior) => void;
  /** Scrolls to the oldest loaded message. */
  scrollToStart: (behavior?: ScrollBehavior) => void;
}

export interface MessageScrollerProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name of the scrolling region. Default "Messages". */
  label?: string;
  /** Where it opens: at the newest message (`end`, default) or the oldest (`start`). */
  defaultPosition?: 'start' | 'end';
  /** Imperative handle: `scrollToEnd`, `scrollToStart`. */
  ref?: Ref<MessageScrollerHandle>;
}

/** Distance from the bottom, in pixels, that still counts as "at the newest message". */
const STICK_THRESHOLD = 48;

/**
 * Scrolling list of messages, newest at the bottom. Based on shadcn/ui Message Scroller.
 * - Opens at the newest message and follows new ones while you are there.
 * - Scrolled up, it stays put; a "Jump To Latest" `Button` (outline, `s`) floats at the bottom,
 *   becoming "New Messages" with a counter when messages arrive.
 * - Shades fade the top and bottom edges while content is hidden there.
 * Fills its parent: place it in a box with a height (a `ThreadPanel`, a flex column).
 */
export function MessageScroller({
  label = 'Messages',
  defaultPosition = 'end',
  ref,
  className,
  children,
  ...rest
}: MessageScrollerProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const atEnd = useRef(defaultPosition === 'end');
  const seen = useRef(0);
  const [edges, setEdges] = useState({ start: false, end: false });
  const [unseen, setUnseen] = useState(0);

  const count = () => content.current?.querySelectorAll('[data-slot=message]').length ?? 0;

  const measure = useCallback(() => {
    const el = viewport.current;
    if (!el) return;
    const fromEnd = el.scrollHeight - el.clientHeight - el.scrollTop;
    atEnd.current = fromEnd <= STICK_THRESHOLD;
    if (atEnd.current) {
      seen.current = count();
      setUnseen(0);
    }
    const next = { start: el.scrollTop > 1, end: fromEnd > 1 };
    setEdges((e) => (e.start === next.start && e.end === next.end ? e : next));
  }, []);

  const scrollToEnd = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const el = viewport.current;
    if (!el) return;
    atEnd.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior });
  }, []);

  const scrollToStart = useCallback((behavior: ScrollBehavior = 'smooth') => {
    viewport.current?.scrollTo({ top: 0, behavior });
  }, []);

  useImperativeHandle(ref, () => ({ scrollToEnd, scrollToStart }), [scrollToEnd, scrollToStart]);

  // Open at the chosen end without a visible jump.
  useLayoutEffect(() => {
    if (defaultPosition === 'end') scrollToEnd('instant');
    seen.current = count();
    measure();
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When the content grows: follow it at the newest message, otherwise count the new messages.
  useEffect(() => {
    const el = content.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      if (atEnd.current) {
        scrollToEnd('instant');
        seen.current = count();
      } else {
        setUnseen(Math.max(0, count() - seen.current));
      }
      measure();
    });
    observer.observe(el);
    observer.observe(viewport.current!);
    return () => observer.disconnect();
  }, [measure, scrollToEnd]);

  return (
    <div data-slot="message-scroller" {...rest} className={clsx('relative flex min-h-0 flex-1 flex-col', className)}>
      <div
        ref={viewport}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={measure}
        className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-line-accent"
      >
        <div
          ref={content}
          role="log"
          aria-relevant="additions"
          className="flex min-h-full flex-col justify-end gap-xxl p-xxl"
        >
          {children}
        </div>
      </div>
      <ScrollShade edge="top" show={edges.start} className="from-surface" />
      <ScrollShade edge="bottom" show={edges.end} className="from-surface" />
      {edges.end && (
        <div className="pointer-events-none absolute inset-x-0 bottom-xxl z-20 flex justify-center">
          <Button
            size="s"
            variant="outline"
            leadingIcon="arrow-down-long"
            counter={unseen > 0 ? unseen : undefined}
            onClick={() => scrollToEnd()}
            className="pointer-events-auto shadow-lg"
          >
            {unseen > 0 ? 'New Messages' : 'Jump To Latest'}
          </Button>
        </div>
      )}
    </div>
  );
}
