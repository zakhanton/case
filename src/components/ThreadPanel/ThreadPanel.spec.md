# ThreadPanel

A thread of comments between people in a drawer: discussing an asset, a report, a lease or a task without leaving the page. It puts together a `Container` drawer, a `PanelHeader`, a `MessageScroller` with the `Message`s and a `MessageInput`. Not for AI assistant chats.

## When to Use

- Comments about one record, next to the page it belongs to.
- Use a `Container` drawer instead for details or a form, and an `Alert` for a message from the system.

## Structure

1. `PanelHeader`: `title` (Title Case: "Comments", "Discussion"), optional `subtitle` with what the thread is about ("Harbor Point Plaza · Lease renewal"), optional ghost `s` `action`, close button.
2. `MessageScroller` (`children`): `MessageSeparator`s, `MessageGroup`s and `Message`s, oldest first. While there are none, an `Empty` (size `m`, `chat-alt` icon, "No Comments Yet").
3. `input`: a `MessageInput`, `px-xxl pb-xxl pt-s`, always visible under the messages. Leave it out for a read-only thread.

## Sizes

| | Width |
| --- | --- |
| `m` (default) | width30 (480px) |
| `l` | width40 (640px), for threads with many images |

## Look and Behavior

- A `Container` drawer: `surface`, `rounded-2xl`, 1px `line` stroke, `shadow-xl`, `xxl` from the top, right and bottom of the window, no backdrop: the page stays usable. As an `AppShell` side panel (`inline`, in `panel`) beside the page (from `xl`), it has the stroke and no shadow.
- The body doesn't scroll itself (`Container` `scroll={false}`); the `MessageScroller` does, with its own shades and "Jump To Latest" button.
- Escape and the close button call `onClose`. After sending, call `scrollToEnd()` on `scrollerRef`.
- `inline` renders it in place (docs, a page column); give the parent a height.

## Rules

- One thread per panel. The subtitle names the record, so the reader knows what is being discussed.
- Mention people with `@` to notify them; don't use the thread for system messages (use an `Alert`).
