# Message

One message in a thread of comments between people: who wrote it, when, the text, and the replies to it. Threads discuss an asset, a report, a lease or a task. Based on [shadcn/ui Message](https://ui.shadcn.com/docs/components/base/message) and [Bubble](https://ui.shadcn.com/docs/components/base/bubble), with sRE tokens and components. Not for AI assistant chats (no streaming, no roles); those get their own components.

## When to Use

- Comments and discussions between users, in a `ThreadPanel` drawer or in a page section with a `MessageScroller`.
- Use a `Toast` for a short notice about another user's change, and an `Alert` for a system message about the content.

## Parts

| Part | Use |
| --- | --- |
| `Message` | The row. `align="start"` (default): someone else's message, on the left with an avatar. `align="end"`: your own, on the right, no avatar. |
| `MessageAvatar` | Avatar slot (`height2` wide), holding an `Avatar` size `m`, lined up with the bottom of the bubble (above a footer). Empty on earlier messages of a group. |
| `MessageContent` | Column with header, bubble and footer, `gap-s`. Fits its content, up to 80% of the row. |
| `MessageHeader` | `name` (Body S medium) and `time` (Body S, `on-surface-muted`). First message of a group only; your own messages show only the time. |
| `Bubble` | The message surface, see Bubble. |
| `MessageQuote` | The message this one replies to, first in the bubble: author and one truncated line, 2px `line-strong` bar on the left. |
| `MessageFooter` | Body S, `on-surface-muted` line under the bubble: "Seen by …", or a send error. |
| `MessageActions` | Hover toolbar beside your own message (`end`) only: one ghost `xs` `IconButton`, delete (`trash`, "Delete message"), in a `surface` pill with a `line` stroke and `shadow-sm`. Shows on hover or keyboard focus. Others' messages have no actions. |
| `MessageGroup` | Consecutive messages from one sender, `gap-s` apart. |
| `MessageSeparator` | A centered Body S label between two lines: a day, or `variant="unread"` where new messages start. |

## Bubble

| Variant | Look | Use |
| --- | --- | --- |
| `muted` | `surface-muted` | Messages from others (default on `start`) |
| `accent` | `surface-accent` | Your own messages (default on `end`) |
| `danger` | `surface-danger`, `line-danger` stroke | Your message that was not delivered |

- Body M, `on-surface`, `px-xl py-l`, content `gap-l` (text, quote, attachments stack inside).
- `rounded-xl`, with a `rounded-sm` corner towards the sender: bottom left on `start`, bottom right on `end`.
- Text wraps and keeps line breaks. Each run of text and mentions is one paragraph. Mentions inside are `Mention` chips (see Mention).
- Images sent without text go straight in `MessageContent` as an `AttachmentGroup` (`wrap`), without a bubble. Files sent with text go inside the sender's bubble (`muted` or `accent`), under the text. There is no separate look for rich content: the bubble color always tells whose message it is.

## Layout

| | |
| --- | --- |
| Row | Avatar, content, actions, `gap-l`, aligned to the bottom; mirrored on `end` |
| Between groups | `gap-xxl` (set by `MessageScroller`) |
| Inside a group | `gap-s` |
| Header and footer | `px-s`, so their text lines up with the bubble's rounded edge |

## Grouping

- Messages from the same sender within a few minutes go in one `MessageGroup`.
- The header (name, time) shows on the first message; the avatar on the last; earlier messages keep an empty `MessageAvatar` so the bubbles line up.
- A `MessageSeparator` breaks a group: a new day, or the first unread message.

## States

| State | How |
| --- | --- |
| Sent | Default |
| Seen | `MessageFooter` "Seen by Maria Lopez, David Chen" (own messages) |
| Failed | `danger` bubble; `MessageFooter` in `on-surface-danger` with an `info` icon, the reason and a ghost-action `s` "Retry" `Button` |

## Rules

- Text in sentence case. Time as "10:24" today, "Yesterday 16:02", or the date in a separator.
- No AI patterns: no typing streams, roles or model output styling.
- The only message action is delete, and only the author can delete a message: show `MessageActions` on your own messages only. No reply, edit, more menu or emoji reactions.

## Accessibility

- `MessageActions` is a `toolbar`; it becomes visible when a button in it gets focus.
- The delete button has a `label` ("Delete message").
- Status is never told by color alone: a failed message says why in the footer.
