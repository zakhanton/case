# Alert

An inline message inside a page, modal or popup that stays on screen until its cause is gone: a missing setting, a failed import, a lease about to expire, a finished check. It fills the full width of its container and sits in the flow of the content (unlike `Toast`, which floats and closes itself).

## When to Use

- Use an alert for a state the user should know about while working in this place: "Rent roll is missing for March", "This report uses last year's data".
- Use a `Toast` instead for something that happened elsewhere or in the background, and a confirmation modal for a decision the user must make now.
- One alert per area. Put it at the top of the area it is about.

## Variants

| Variant | Use | Background | Icon |
| --- | --- | --- | --- |
| `info` (default) | Neutral information, tips | `surface-accent` | `info`, `on-surface-accent` |
| `warning` | Something to check, may cause a problem | `surface-warning` | `info` turned upside down (exclamation mark), `on-surface-warning` |
| `danger` | Error: failed, invalid, not saved | `surface-danger` | `close-ring`, `on-surface-danger` |
| `success` | Done, all good | `surface-success` | `check-ring`, `on-surface-success` |

Icons are the same as in `Toast`. There is no border.

## Structure

Left to right, `gap-l` apart:

1. Status icon, 16px, colored by the variant, centered on the first title line.
2. Text column, `gap-xs` between rows:
   - Title (`title`, required): `body-m` medium, `on-surface`, sentence case.
   - Text (`description`, optional): `body-m` regular, `on-surface-muted`, sentence case; wraps.
   - Buttons (`actions`, optional): size `s` `Button`s under the text, left aligned, `gap-l` apart, `mt-l` above. Use `outline`, or `primary` for the main one. Title Case labels.
   - A button that acts on several records can list them: it shows their number (`counter`) and the `expand-down` trailing icon, and opens a popup `Container` under it with one `Item` per record. Picking a record opens it. Example: the budgets list's analysis alert (ListPage, Analysis Alert).

| | |
| --- | --- |
| Width | full width of its container (`w-full`) |
| Height | grows with the content |
| Padding | `px-xxl`, `py-xl` |
| Radius | `rounded-lg` |

## In Containers

- Page: at the top of the content, full width.
- Modal or drawer: first in the body, with an extra `px-l` (like body text), so its edges line up with the header title.
- Popup or dropdown: first in the body, directly in the body padding, so its edges line up with the item hover backgrounds.

## Accessibility

`danger` and `warning` alerts get `role="alert"` (announced right away); `info` and `success` get `role="status"`.

## Rules

- Do not change the colors or the icon of a variant; pick the variant that matches the meaning.
- Keep the title short (one line); put details in the text.
- At most two buttons.
