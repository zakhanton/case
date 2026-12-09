# Footer

The bottom row of a page, a popup, a dropdown, a drawer or a modal: the actions for what is selected or edited there.

Two parts:

- **`FloatingFooter`**: pages, popups, dropdowns and drawers. Appears only while items are selected.
- **`ModalFooter`**: modals. Always visible.

## Floating Footer (Page, Popup, Dropdown, Drawer)

Appears over the body only while some items are selected (`count` above 0), `xxl` from the left, right and bottom edges of its parent. Its parent (the `Container`, or the page body) is `relative`.

Structure, left to right:

1. Count (`count`, `countLabel`): `outline` `Badge`, size `s`, with the number of selected items ("3 selected").
2. Actions (`actions`): in the middle, size `m` `primary` `Button`s, `gap-l` apart. `success` or `danger` buttons only when explicitly asked for. Groups of actions can be separated by a `FooterDivider` (1px vertical `line-inverse`, `height1-5` high).
3. Close button: `primary` `IconButton`, size `m`, icon `close-round`, at the right side. Calls `onClose`, which cancels the selection. Always there.

| | |
| --- | --- |
| Height | `h-height3` (48px) |
| Padding | `pl-xl`, `pr-l` |
| Gap between the parts | `gap-xl` |
| Background | `primary`, solid, no hover |
| Radius | `rounded-xl` |
| Shadow | `shadow-lg` |
| Distance from the parent edges | `xxl` left, right and bottom |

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

## Props

- `FloatingFooter`: `count`, `countLabel` (default "{count} selected"), `actions`, `onClose`, `closeLabel` (default "Cancel selection"), plus native `<div>` attributes. Renders `role="toolbar"`.
- `FooterDivider`: native `<div>` attributes. Renders `role="separator"`.
- `ModalFooter`: `onCancel`, `cancelLabel` (default "Cancel"), `actions`, plus native `<div>` attributes.

## Rules

- Button labels use Title Case ("Save Changes", "Move to Portfolio"); the count uses sentence case ("3 selected").
- Pages, popups, dropdowns and drawers use `FloatingFooter`; modals use `ModalFooter`. Never build your own footer.
- Show the floating footer only while something is selected; the close button clears the selection.
- Floating footer actions are `primary` unless `success` or `danger` is asked for.
- Use only regular-style icons (2px stroke).
