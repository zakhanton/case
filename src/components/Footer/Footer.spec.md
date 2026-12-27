# Footer

The bottom row of a page, a popup, a dropdown, a drawer or a modal: the actions for what is selected or edited there.

Three parts:

- **`FloatingFooter`**: pages, popups, dropdowns and drawers. Appears only while items are selected (in a `FilterBadge` dropdown: while the selection has unapplied changes, or can be saved).
- **`ModalFooter`**: modals. Always visible.
- **`PopupFooter`**: popups and dropdowns with one action for the whole list. Always visible.

## When to Use

- `FloatingFooter`: actions for the items selected on a page or in a popup, dropdown or drawer.
- `ModalFooter`: Cancel and the main action of a modal.
- `PopupFooter`: one action for the whole list in a popup or dropdown.
- Not for actions of the page itself: they go in the `PageHeader`.

## Floating Footer (Page, Popup, Dropdown, Drawer)

Appears over the body only while some items are selected (`count` above 0), `xxl` above the bottom edge of its parent and centered. It is as wide as its content and never wider than the parent minus `xxl` on each side. Its parent (the `Container`, or the page body) is `relative`. In a `Container`, the body gets `height5` bottom padding while the footer shows, so the last items can scroll out from under it; a page body adds the same itself.

Structure, left to right, `gap-xl` between the parts:

1. Count (`count`, `countLabel`): `outline` `Badge`, size `xs`, with the number of selected items ("3 selected").
2. Divider: 1px vertical `line-inverse`, `height1-5` high.
3. Actions (`actions`): a list of actions, each with a Title Case `label` for its button, a sentence case `itemLabel` for its item in More, an optional `icon` and `variant`. Size `m` `primary` `Button`s, `gap-l` apart, as many as fit (see Width). Usually up to 3; more only where all of them are specified to show on a wide page (raw data: 4). `success` or `danger` only when explicitly asked for. No dividers between the buttons.
4. More: a `primary` `IconButton` (`meatballs-menu`, "More Actions") after the buttons, shown when some actions don't fit or `more` is set. It opens a popup (`Container`, size `s`) above it: the actions that don't fit, as `single` button `Item`s in an `ItemGroup` (with their icons), then `more`, actions that always live there. Outside click, Escape or a click on an item closes it.
5. Divider: same as 2.
6. Close button: `primary` `IconButton`, size `m`, icon `close-round`, at the right side. Calls `onClose`, which cancels the selection. Always there; off (`closeDisabled`) while there is nothing to cancel.

| | |
| --- | --- |
| Height | `h-height3` (48px) |
| Padding | `pl-xl`, `pr-l` |
| Width | fits the content, at most the parent width minus `xxl` on each side |
| Background | `primary`, solid, no hover |
| Radius | `rounded-full` |
| Shadow | `shadow-lg` |
| Position | centered, `xxl` above the parent's bottom edge |

### Width

The footer is always one line. It measures its space (the parent minus `xxl` on each side) on every resize: while every action fits as a button, all show; when they don't (a narrower page, a phone), the last ones move one by one into the More popup, and come back as the space grows. On a phone usually only the count, More and the close button stay.

On the `primary` background, `primary` buttons read like secondary buttons: same color as the footer until hovered. This is an exception for the floating footer only; everywhere else a view has one `primary` button.

Disabled `primary` buttons (an action, the close button) keep the footer's `primary` background and turn `on-primary-muted`, so they step back instead of standing out as a light fill.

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

## Popup Footer

Always visible, under the body, for one action that goes beyond the list: "More Filters" in the `ObjectFilters` popup. Not for acting on selected items (`FloatingFooter`).

It holds one full-width size `m` `Button` (`fullWidth`), usually `primary`.

| | |
| --- | --- |
| Padding | `px-l`, `pb-l`; the body's own bottom padding (`l`) is above it |
| Background | `surface` |
| Top stroke | none, as in a modal footer |

## Props

- `FloatingFooter`: `count`, `countLabel` (default "{count} selected"), `actions` (`label`, `itemLabel`, `icon`, `variant`, `onClick`, `disabled`), `more`, `moreLabel` (default "More Actions"), `onClose`, `closeLabel` (default "Cancel Selection"), `closeDisabled`, plus native `<div>` attributes. Renders `role="toolbar"`.
- `ModalFooter`: `onCancel`, `cancelLabel` (default "Cancel"), `actions`, plus native `<div>` attributes.
- `PopupFooter`: `children` (one `Button`), plus native `<div>` attributes.

## Rules

- Button labels use Title Case ("Save Changes", "Move to Portfolio"); the count uses sentence case ("3 selected").
- Pages, popups, dropdowns and drawers use `FloatingFooter`; modals use `ModalFooter`; one action for a whole popup list goes in a `PopupFooter`. Never build your own footer.
- Show the floating footer only while something is selected; the close button clears the selection. In a `FilterBadge` dropdown it shows while the selection has unapplied changes (with save actions also while 2 or more options are selected); Apply confirms them and the close button ("Discard Changes") brings the applied selection back.
- Floating footer actions are `primary` unless `success` or `danger` is asked for. Usually up to 3 actions; the rest go in `more`, unless they are specified to show on wide pages. Never two lines: what doesn't fit goes into More.
- Use only regular-style icons (2px stroke).
