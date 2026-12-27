# MessageInput

The box for writing a message in a thread: attachments being added, a text field that grows with the text, and a toolbar to attach files, mention people and send. Its stroke and states match `Input`.

## When to Use

- To write a message in a `ThreadPanel` or another thread.
- Use `TextArea` instead for notes and descriptions that are saved with a form.

## Structure

1. Attachments (`attachments`, optional): an `AttachmentGroup` (row, scrolls sideways) of `Attachment`s with a remove action.
2. Text field: starts at one line (Body M, 20px) and grows with the text up to `maxRows` (3, 6 default, or 10 lines), then scrolls. Placeholder sentence case: "Write a comment…".
3. Toolbar: ghost `s` `IconButton`s on the left (attach `paper-clip`, mention `user`, then `actions`), the send `IconButton` on the right (`primary` `s`, `send-hor`).

## Look

| | |
| --- | --- |
| Box | `surface`, 1px stroke, `rounded-lg`, `p-l`, `gap-m` between attachments, text and toolbar |
| Stroke | `line`; `line-strong` on hover; `line-accent` while focused or while the mention list is open |
| Disabled | `surface-disabled`, `line-disabled`, `on-surface-disabled` text and placeholder; every button disabled |
| Send | Disabled while the text is empty and there are no attachments |

## Behavior

- Enter sends; Shift+Enter adds a line. The text is cleared after sending (unless `value` is controlled).
- `onSend` gets the trimmed text and the mentioned people (`findMentions`).
- `@` opens `MentionSuggestions` above the box (see Mention). The mention button inserts `@` at the caret.
- The attach button calls `onAttach` (open a file picker); the parent adds the `Attachment`s and sets `hasAttachments`.
- In a `ThreadPanel`, it sits under the messages, `xxl` from the panel edges.

## Props

| Prop | Use |
| --- | --- |
| `value`, `onValueChange` | Controlled text (optional) |
| `onSend` | `{ text, mentions }` |
| `people` | People who can be mentioned; without them there is no mention list or button |
| `attachments`, `hasAttachments` | Attachments above the text, and whether there are any |
| `onAttach` | Shows the attach button |
| `actions` | More ghost `s` icon buttons in the toolbar |
| `maxRows` | 3, 6 (default) or 10 lines before scrolling |
| `disabled`, `placeholder`, `label` | |

## Rules

- One per thread, always under the messages.
- Keep the send button visible and disabled while there is nothing to send; never hide it.

## Accessibility

- The text field is named by `label` (default "Message"). With `people` it is a `combobox` controlling the suggestions.
- Every icon button has a label: "Attach Files", "Mention Someone", "Send (Enter)".
