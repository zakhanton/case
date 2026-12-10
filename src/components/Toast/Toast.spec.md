# Toast

A short notice at the top center of the page about something that happened elsewhere or in the background: settings updated, an entity created by another user, an import finished, an export failed. It sits on the contrasting `primary` background and closes itself after a few seconds.

## When to Show a Toast

Only where the spec of a page or flow explicitly calls for one. Actions do not show a toast by default.

- Show one when the user would not otherwise see the result: another user created an asset ("John Doe created the asset Riverside Plaza"), a background job finished or failed, settings were saved on a page that stays open.
- Do not show one for the user's own action when the result is already on screen: creating an asset in a modal and clicking Create closes the modal and shows the new asset, so a "Asset created" toast adds nothing.
- Never use a toast for something the user must act on or read in full: use a confirmation modal.

## Variants

| Variant | Use | Icon |
| --- | --- | --- |
| `success` | Saved, created, finished | `check-ring`, `on-primary-success` |
| `warning` | Done, with something to check | `info` turned upside down (exclamation mark), `on-primary-warning` |
| `danger` | Error: failed, lost, not saved | `close-ring`, `on-primary-danger` |
| `accent` | Informational: another user's change, news | `info`, `on-primary-accent` |

The variant changes only the icon. The background is always `primary`.

## Structure

Left to right, `gap-l` apart. The icon, action and close button stay on the first line (each in a `height2` row) while the message wraps under itself.

1. Status icon, 16px, colored by the variant.
2. Message (`message`): `body-m` regular, `on-primary`, sentence case. Wraps to more lines when it is wider than the toast allows.
3. Action (`action`, optional): one size `s` `primary` `Button` ("View Asset", "Undo"). On the `primary` background it reads like a secondary button, as in `FloatingFooter`.
4. Close button: `primary` `IconButton`, size `m`, icon `close-round`.
5. Countdown line: 2px, along the whole bottom edge (see Auto Close).

| | |
| --- | --- |
| Height | at least `height3` (48px, one line); grows with the message |
| Padding | `py-l`, `pl-xl`, `pr-l`; the message has `py-m` to center one line on the `height2` close button |
| Width | fits the content, at most `width30` (480px) and the page width minus `xxl` on each side |
| Background | `primary`, text `on-primary` |
| Radius | `rounded-lg` (8px) |
| Shadow | `shadow-lg` |
| Position | fixed, centered horizontally, `xxl` from the top of the window |

## Auto Close

- Closes after `duration` milliseconds (default 5000).
- The countdown shows as a 2px line along the bottom edge, clipped by the radius: `line-inverse` track, `on-primary` bar that shrinks from right to left as time runs out.
- The countdown pauses while the toast is hovered or has focus, and continues from where it stopped.
- `duration={0}` turns auto close off and hides the line. Use it only for errors the user must notice.

## Stack

`ToastProvider` wraps the app once and holds the toasts; `useToast().show({ variant, message, action, duration })` shows one and returns its id, `useToast().close(id)` closes it. Toasts stack at the top center, newest on top, `gap-l` apart, at most 3 (`max`); a 4th closes the oldest.

## Props

- `Toast`: `variant` (`success` | `warning` | `danger` | `accent`, default `accent`), `message`, `action`, `duration` (ms, default 5000, `0` = no auto close), `onClose`, `closeLabel` (default "Close"), plus native `<div>` attributes. Renders `role="status"`, `role="alert"` for `danger`.
- `ToastProvider`: `max` (default 3), `position` (`page` fixed to the window, default; `parent` absolute in the nearest `relative` parent, for previews).
- `useToast()`: `show(options)`, `close(id)`.

## Rules

- Show a toast only where it is explicitly specified; never for every action.
- Message in sentence case, as short as possible (two lines at most), without a period at the end; name who did what ("John Doe created the asset Riverside Plaza"). Button labels in Title Case.
- One action at most. Never put a form or a list in a toast.
- Use only regular-style icons (2px stroke).
