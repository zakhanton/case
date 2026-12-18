# Footer

The bottom row of a page, a popup, a dropdown, a drawer or a modal: the actions for what is selected or edited there.

Two parts:

- **`FloatingFooter`**: pages, popups, dropdowns and drawers. Appears only while items are selected.
- **`ModalFooter`**: modals. Always visible.

## Floating Footer (Page, Popup, Dropdown, Drawer)

Appears over the body only while some items are selected (`count` above 0), `xxl` above the bottom edge of its parent and centered. It is as wide as its content and never wider than the parent minus `xxl` on each side. Its parent (the `Container`, or the page body) is `relative`. In a `Container`, the body gets `height5` bottom padding while the footer shows, so the last items can scroll out from under it; a page body adds the same itself.

Structure, left to right, `gap-xl` between the parts:

1. Count (`count`, `countLabel`): `outline` `Badge`, size `xs`, with the number of selected items ("3 selected").
2. Divider: 1px vertical `line-inverse`, `height1-5` high.
3. Actions (`actions`): up to 3 size `m` `primary` `Button`s, `gap-l` apart. `success` or `danger` buttons only when explicitly asked for. No dividers between the buttons.
4. More (`more`, optional): when more than 3 actions are needed, a `primary` `IconButton` (`meatballs-menu`) after the actions opens a popup (`Container`, size `s`) above it with the rest, as `single` button `Item`s in an `ItemGroup`. Outside click, Escape or a click on an item closes it.
5. Divider: same as 2.
6. Close button: `primary` `IconButton`, size `m`, icon `close-round`, at the right side. Calls `onClose`, which cancels the selection. Always there.

| | |
| --- | --- |
| Height | `h-height3` (48px) |
| Padding | `pl-xl`, `pr-l` |
| Width | fits the content, at most the parent width minus `xxl` on each side |
| Background | `primary`, solid, no hover |
| Radius | `rounded-full` |
| Shadow | `shadow-lg` |
| Position | centered, `xxl` above the parent's bottom edge |

### Collapsible actions (exception)

A footer whose actions should all show on a wide page, even more than 3 (raw data: Exclude Globally, Negative Row, Positive Row, Reset), passes them as `collapsibleActions` (each with a Title Case `label` for its button and a sentence case `itemLabel` for its item) instead of `actions`. While the pill fits on one line, every action is a `primary` button. When it doesn't (a narrower page, a phone), the last actions move one by one into the More popup, as `single` button `Item`s before any `more` items, and the More button shows. The footer stays one line: it never stacks.

### Narrow

When the pill does not fit on one line (e.g. a phone) and its actions are `actions`, it stacks into a full-width card, `rounded-2xl`, padding `l` (`pl-xl`), `gap-l`. First line: the count badge and a size `s` close button at the right. Second line: the actions, sharing the width equally. No dividers. It goes back to the pill as soon as the pill fits.

On the `primary` background, `primary` buttons read like secondary buttons: same color as the footer until hovered. This is an exception for the floating footer only; everywhere else a view has one `primary` button.

## Modal Footer

Always visible, under the body.

Structure:

1. Cancel button (`onCancel`, `cancelLabel`): `outline` `Button`, size `m`, at the left side.
2. Actions (`actions`): size `m` `Button`s at the right side, `gap-xl` apart. The main button is last: `success` ("Save"), `danger` ("Delete"), or in some cases `primary`. One extra `outline` button can go before it.

| | |
| --- | --- |
| Height | `h-height4` (64px) |
| Padding X | `px-xxl` |
| Background | `surface` |
| Top stroke | none: while more of the body is below, the body's bottom shade marks it (see Container) |

In a confirmation modal the footer holds all the actions: the header has no icon buttons.

## Props

- `FloatingFooter`: `count`, `countLabel` (default "{count} selected"), `actions` or `collapsibleActions` (`label`, `itemLabel`, `onClick`, `disabled`), `more`, `moreLabel` (default "More actions"), `onClose`, `closeLabel` (default "Cancel selection"), plus native `<div>` attributes. Renders `role="toolbar"`.
- `ModalFooter`: `onCancel`, `cancelLabel` (default "Cancel"), `actions`, plus native `<div>` attributes.

## Rules

- Button labels use Title Case ("Save Changes", "Move to Portfolio"); the count uses sentence case ("3 selected").
- Pages, popups, dropdowns and drawers use `FloatingFooter`; modals use `ModalFooter`. Never build your own footer.
- Show the floating footer only while something is selected; the close button clears the selection.
- Floating footer actions are `primary` unless `success` or `danger` is asked for. At most 3 buttons; put the rest behind "More". The exception is a footer whose actions are specified to all show on wide pages: `collapsibleActions`.
- Use only regular-style icons (2px stroke).
