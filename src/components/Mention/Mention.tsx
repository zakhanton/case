import { Fragment, type HTMLAttributes, type ReactNode } from 'react';
import clsx from 'clsx';

/** A person who can be mentioned. */
export interface MentionPerson {
  id: string;
  /** Full name: shown in the suggestions and inserted as `@Name`. */
  name: string;
  /** Second line in the suggestions: role or team ("Asset manager"). */
  description?: string;
  /** Photo URL for the `Avatar`. */
  avatar?: string;
}

export interface MentionProps extends HTMLAttributes<HTMLSpanElement> {
  /** Name of the person, shown after `@`. */
  name: string;
  /** The mention is you: `warning-muted` instead of `accent-muted`, so mentions of you stand out. */
  self?: boolean;
}

/** A person mentioned in a message: `@Name`, medium weight, on an `accent-muted` (or `warning-muted` for you) chip. */
export function Mention({ name, self = false, className, ...rest }: MentionProps) {
  return (
    <span
      data-slot="mention"
      {...rest}
      className={clsx(
        'rounded-sm px-xs font-medium whitespace-nowrap',
        self ? 'bg-warning-muted text-on-warning-muted' : 'bg-accent-muted text-on-accent-muted',
        className,
      )}
    >
      @{name}
    </span>
  );
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Message text with every `@Name` of `people` shown as a `Mention`. Longer names are matched first,
 * so "@Anna Lee" wins over "@Anna". `selfId` marks mentions of you.
 */
export function withMentions(text: string, people: MentionPerson[], selfId?: string): ReactNode {
  const names = [...people].sort((a, b) => b.name.length - a.name.length);
  if (names.length === 0) return text;
  const pattern = new RegExp(`@(${names.map((p) => escape(p.name)).join('|')})`, 'g');
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const person = names.find((p) => p.name === match[1])!;
    parts.push(text.slice(last, match.index));
    parts.push(<Mention key={match.index} name={person.name} self={person.id === selfId} />);
    last = match.index + match[0].length;
  }
  parts.push(text.slice(last));
  return parts.map((part, i) => <Fragment key={i}>{part}</Fragment>);
}

/** The people whose `@Name` appears in `text`. */
export function findMentions(text: string, people: MentionPerson[]) {
  return people.filter((p) => text.includes(`@${p.name}`));
}
