import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import clsx from 'clsx';
import { IconButton } from '../Button';
import { boxState } from '../Input/inputStyles';
import { filterPeople, findMentions, MentionSuggestions, type MentionPerson } from '../Mention';

export interface MessageSendEvent {
  /** Text, trimmed. Mentions are in it as `@Name`. */
  text: string;
  /** People mentioned in the text. */
  mentions: MentionPerson[];
}

export interface MessageInputProps {
  /** Controlled text. Leave out to let the input keep its own text (cleared after sending). */
  value?: string;
  /** Called on every change of the text. */
  onValueChange?: (value: string) => void;
  /** Called with the text and mentions on Enter or the send button. Not called while empty with no attachments. */
  onSend?: (message: MessageSendEvent) => void;
  /** Placeholder, sentence case. Default "Write a comment…". */
  placeholder?: string;
  /** People who can be mentioned with `@`. Without them, `@` is plain text and the mention button is hidden. */
  people?: MentionPerson[];
  /** Attachments being added: an `AttachmentGroup` of `Attachment`s with a remove action. Shown above the text. */
  attachments?: ReactNode;
  /** `true` while there is at least one attachment, so an empty text can still be sent. */
  hasAttachments?: boolean;
  /** Called by the attach button (`paper-clip`), e.g. to open a file picker. Hidden when not set. */
  onAttach?: () => void;
  /** Extra ghost `s` icon buttons after attach and mention. */
  actions?: ReactNode;
  /** Most text lines before the text scrolls. Default 6. The field starts at one line and grows. */
  maxRows?: 3 | 6 | 10;
  disabled?: boolean;
  /** Accessible name of the text field. Default "Message". */
  label?: string;
  className?: string;
}

const maxHeights = { 3: 'max-h-15', 6: 'max-h-30', 10: 'max-h-50' };

/** The `@query` right before the caret, if the caret is in one. */
function mentionQuery(text: string, caret: number) {
  const match = /(^|\s)@([^\s@]*)$/.exec(text.slice(0, caret));
  return match ? { start: caret - match[2].length - 1, query: match[2] } : null;
}

/**
 * The box for writing a message: attachments, a text field that grows from one line up to `maxRows`,
 * and a toolbar (attach, mention, send). The input box stroke and states match `Input`.
 * Enter sends, Shift+Enter adds a line. Typing `@` opens `MentionSuggestions` above the box.
 */
export function MessageInput({
  value: valueProp,
  onValueChange,
  onSend,
  placeholder = 'Write a comment…',
  people,
  attachments,
  hasAttachments = false,
  onAttach,
  actions,
  maxRows = 6,
  disabled = false,
  label = 'Message',
  className,
}: MessageInputProps) {
  const [inner, setInner] = useState('');
  const value = valueProp ?? inner;
  const field = useRef<HTMLTextAreaElement>(null);
  const listId = useId();
  const [mention, setMention] = useState<{ start: number; query: string } | null>(null);
  const [active, setActive] = useState(0);
  // Caret to restore after a programmatic edit (picking a mention), applied before the next keystroke.
  const pendingCaret = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = field.current;
    if (el && pendingCaret.current !== null) {
      el.focus();
      el.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  });
  const suggestions = mention && people ? filterPeople(people, mention.query) : [];

  const setValue = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };

  const syncMention = (text: string, caret: number) => {
    const next = people?.length ? mentionQuery(text, caret) : null;
    setMention(next);
    if (next?.query !== mention?.query) setActive(0);
  };

  const canSend = !disabled && (value.trim().length > 0 || hasAttachments);

  const send = () => {
    if (!canSend) return;
    const text = value.trim();
    onSend?.({ text, mentions: findMentions(text, people ?? []) });
    if (valueProp === undefined) setInner('');
    setMention(null);
  };

  const pick = (person: MentionPerson) => {
    if (!mention) return;
    const caret = field.current?.selectionStart ?? value.length;
    const insert = `@${person.name} `;
    const next = value.slice(0, mention.start) + insert + value.slice(caret);
    setValue(next);
    setMention(null);
    const pos = mention.start + insert.length;
    pendingCaret.current = pos;
  };

  /** Starts a mention at the caret, as if `@` was typed. */
  const startMention = () => {
    const el = field.current;
    if (!el) return;
    const caret = el.selectionStart ?? value.length;
    const before = value.slice(0, caret);
    const insert = before === '' || /\s$/.test(before) ? '@' : ' @';
    const next = before + insert + value.slice(caret);
    setValue(next);
    const pos = caret + insert.length;
    setMention({ start: pos - 1, query: '' });
    setActive(0);
    pendingCaret.current = pos;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (mention && suggestions.length > 0) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const step = e.key === 'ArrowDown' ? 1 : -1;
        setActive((i) => (i + step + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        pick(suggestions[active]);
        return;
      }
    }
    if (mention && e.key === 'Escape') {
      e.preventDefault();
      setMention(null);
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  const open = Boolean(mention);

  return (
    <div data-slot="message-input" className={clsx('relative w-full', className)}>
      {open && (
        <MentionSuggestions
          people={suggestions}
          activeIndex={active}
          onSelect={pick}
          listId={listId}
          className="absolute bottom-full left-0 mb-s"
        />
      )}
      <div
        className={clsx(
          'flex w-full flex-col gap-m rounded-lg border p-l text-body-m transition-colors',
          boxState({ disabled, active: open }),
        )}
      >
        {attachments}
        <textarea
          ref={field}
          rows={1}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={label}
          role={people?.length ? 'combobox' : undefined}
          aria-expanded={people?.length ? open : undefined}
          aria-controls={open ? listId : undefined}
          aria-autocomplete={people?.length ? 'list' : undefined}
          aria-activedescendant={open && suggestions.length ? `${listId}-${active}` : undefined}
          onChange={(e) => {
            setValue(e.target.value);
            syncMention(e.target.value, e.target.selectionStart);
          }}
          onSelect={(e) => syncMention(e.currentTarget.value, e.currentTarget.selectionStart)}
          onBlur={() => setMention(null)}
          onKeyDown={onKeyDown}
          className={clsx(
            'field-sizing-content min-h-height1-25 w-full resize-none bg-transparent px-s outline-none',
            'placeholder:text-on-surface-muted disabled:cursor-not-allowed disabled:placeholder:text-on-surface-disabled',
            maxHeights[maxRows],
          )}
        />
        <div className="flex items-center gap-s">
          {onAttach && (
            <IconButton
              icon="paper-clip"
              label="Attach files"
              variant="ghost"
              size="s"
              disabled={disabled}
              onClick={onAttach}
            />
          )}
          {people && people.length > 0 && (
            <IconButton
              icon="user"
              label="Mention someone"
              variant="ghost"
              size="s"
              disabled={disabled}
              onClick={startMention}
            />
          )}
          {actions}
          <span className="flex-1" />
          <IconButton
            icon="send-hor"
            label="Send (Enter)"
            variant="primary"
            size="s"
            disabled={!canSend}
            onClick={send}
          />
        </div>
      </div>
    </div>
  );
}
