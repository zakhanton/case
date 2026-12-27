# Mention

A person mentioned in a message with `@`: an inline chip in sent text, and the suggestions list that opens while typing `@` in a `MessageInput`. Mentioning someone notifies them.

## When to Use

- To name and notify a person in a message.
- Use an `Avatar` and a name instead to show who owns or wrote something.

## Parts

| Part | Use |
| --- | --- |
| `Mention` | Inline `@Name` chip in message text. |
| `MentionSuggestions` | The list of people that opens above the `MessageInput` while typing `@name`. |
| `withMentions(text, people, selfId)` | Renders message text with every `@Name` of `people` as a `Mention` (longest names first). |
| `filterPeople(people, query)` | People with a name word starting with the query, at most 6. |
| `findMentions(text, people)` | The people mentioned in a text, sent along with the message. |

## Mention Chip

| | Someone else | You (`self`) |
| --- | --- | --- |
| Background | `accent-muted` | `warning-muted` |
| Text | `on-accent-muted`, medium | `on-warning-muted`, medium |

- Inherits the text style of the bubble (Body M). `rounded-sm`, `px-xs`, never wraps inside a name.
- Mentions of you stand out so they are easy to find in a long thread.

## Suggestions

- A dropdown `Container` (size `m`, width23) with a "Mention" `PopupHeader`, `s` (4px) above the input box.
- `double` `Item`s: `Avatar` size `m`, the full name, the role or team as the second line.
- At most 6 people; typing narrows the list. The highlighted person is `selected` (`surface-accent`).
- No match: "No people found", Body S, `on-surface-muted`.

## Behavior

- `@` at the start of the text or after a space opens the list; the text after it filters it.
- Arrow Up and Down move the highlight, Enter or Tab picks, Escape closes; a click picks.
- Picking replaces `@query` with `@Full Name ` and puts the caret after it.
- The mention button in the `MessageInput` toolbar (`user` icon) starts a mention at the caret.

## Rules

- Show the full name, never a nickname or an email.
- Render mentions with `withMentions`; never style a name by hand.

## Accessibility

- The text field is a `combobox` with `aria-controls` and `aria-activedescendant` pointing at the highlighted option.
- The list is a `listbox` of `option`s; focus stays in the text field.
