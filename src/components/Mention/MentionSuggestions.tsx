import type { HTMLAttributes } from 'react';
import clsx from 'clsx';
import { Avatar } from '../Avatar';
import { Container } from '../Container';
import { PopupHeader } from '../Header';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../Item';
import type { MentionPerson } from './Mention';

/** Most suggestions shown at once. */
export const MAX_SUGGESTIONS = 6;

/** People whose name has a word starting with `query` (case-insensitive), at most `MAX_SUGGESTIONS`. */
export function filterPeople(people: MentionPerson[], query: string) {
  const q = query.trim().toLowerCase();
  return people
    .filter(
      (p) =>
        !q ||
        p.name
          .toLowerCase()
          .split(/\s+/)
          .some((w) => w.startsWith(q)) ||
        p.name.toLowerCase().startsWith(q),
    )
    .slice(0, MAX_SUGGESTIONS);
}

export interface MentionSuggestionsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  /** Matching people, already filtered (see `filterPeople`). */
  people: MentionPerson[];
  /** Index of the highlighted person (arrow keys). */
  activeIndex?: number;
  /** Called with the picked person. */
  onSelect?: (person: MentionPerson) => void;
  /** Id of the list, for `aria-controls` on the text field. */
  listId?: string;
}

/**
 * The list that opens while typing `@name`: a dropdown `Container` (size `m`) with a "Mention" `PopupHeader`
 * and `double` `Item`s (`Avatar` m, name, role). The highlighted person is `selected`. Shows "No people found"
 * when nothing matches.
 */
export function MentionSuggestions({
  people,
  activeIndex = 0,
  onSelect,
  listId,
  className,
  ...rest
}: MentionSuggestionsProps) {
  return (
    <Container
      variant="dropdown"
      size="m"
      header={<PopupHeader title="Mention" />}
      className={clsx('z-20', className)}
      {...rest}
    >
      {people.length === 0 ? (
        <p className="px-l py-m text-body-s text-on-surface-muted">No people found</p>
      ) : (
        <ItemGroup variant="double" id={listId} role="listbox" aria-label="People">
          {people.map((person, i) => (
            <Item
              key={person.id}
              as="button"
              role="option"
              id={listId ? `${listId}-${i}` : undefined}
              aria-selected={i === activeIndex}
              selected={i === activeIndex}
              tabIndex={-1}
              // Keep focus in the text field: pick on pointer down, before it blurs.
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect?.(person);
              }}
            >
              <ItemMedia variant="avatar">
                <Avatar name={person.name} src={person.avatar} size="m" />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{person.name}</ItemTitle>
                {person.description && <ItemDescription>{person.description}</ItemDescription>}
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      )}
    </Container>
  );
}
