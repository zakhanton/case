# MessageScroller

The scrolling list of messages in a thread, newest at the bottom. It keeps the reader at the newest message while new ones arrive, and leaves them where they are when they scrolled back to read. Based on [shadcn/ui Message Scroller](https://ui.shadcn.com/docs/components/base/message-scroller), without the AI parts (no streaming or turn anchors).

## When to Use

- Around the messages of a thread, in a `ThreadPanel` or a page section.
- Not for other scrolling content: `Container` and `Table` scroll by themselves.

## Structure

- Fills its parent (`flex-1`): put it in a box with a height, such as a `ThreadPanel` or a flex column in a page.
- In a rounded box (a card with a stroke), give the box `overflow-hidden` so the scroll shades follow its corners. `Container` (and so `ThreadPanel`) already clips.
- Content: `p-xxl`, `gap-xxl` between `MessageGroup`s, `Message`s and `MessageSeparator`s. Short threads sit at the bottom, next to the input.

## Behavior

| Situation | What happens |
| --- | --- |
| Opens | At the newest message (`defaultPosition="end"`), with no visible jump; `start` opens at the oldest |
| New message, reader at the newest (within 48px) | Follows it: scrolls to the new bottom |
| New message, reader scrolled up | Stays put; the floating button changes to "New Messages" with a counter |
| Reader scrolled up | A "Jump To Latest" `Button` (outline, `s`, `arrow-down-long`, `shadow-lg`) floats centered, `xxl` above the bottom edge |
| Button clicked | Smooth scroll to the newest message; it follows new ones again |
| You send a message | Call `scrollToEnd()` on the `ref` handle to show it |

## Scroll Shades

While content is hidden above or below, a `height1-5` (24px) shade fades from `surface` to transparent over that edge, as in `Container`.

## Handle

`ref` gives `scrollToEnd(behavior?)` and `scrollToStart(behavior?)`.

## Rules

- One per thread; it is the only part that scrolls.
- Never move the reader while they read older messages: new ones are announced by the floating button.

## Accessibility

- The scrolling box is a focusable `region` named by `label` (default "Messages"), so it scrolls with the keyboard.
- The content is a `log` (`aria-relevant="additions"`): screen readers announce new messages.
