# Input

A text field. Three parts:

- **`Input`**: one-line text input with optional leading and trailing icons.
- **`SelectInput`**: an input with a trailing arrow (`expand-down`). Clicking it opens a list of options to pick one.
- **`TextArea`**: a multi-line text input, like an `m` input with a height reserved for 3 lines of text (more when set).

## When to Use

- `Input`: one line of text or a number. `TextArea`: longer text. `SelectInput`: one option from a list that is long or needs little space.
- Use `RadioButton` instead for 2 to 5 options worth comparing side by side, `DatePicker` for dates, and `ExpressionEditor` for formulas.

## Structure

1. Label (`label`, optional): the `Label` component, above the input
2. Box: leading icon (`leadingIcon`), unit (`unitBefore`), text, unit (`unitAfter`), trailing icon (`trailingIcon`)
3. Error caption (`error` as a string, optional): under the input

**Default:** size `m`, no icons, a label when the page has room for one.

## Colors and states

| State | Background | Stroke (1px) | Text |
| --- | --- | --- | --- |
| Default | `surface` | `line` | Filled: `on-surface`. Placeholder: `on-surface-muted` |
| Hover (default state only; a focused input keeps `line-accent`) | `surface` | `line-strong` | same |
| Focused (or SelectInput open) | `surface` | `line-accent` | same |
| Error (`error`) | `surface` | `line-danger`, also on hover and focus | same; caption `on-surface-danger` |
| Disabled | `surface-disabled` | `line-disabled` | `on-surface-disabled` |

Icons and units are `on-surface-muted` (`on-surface-disabled` when disabled). No shadow. Corners `rounded-md`, like buttons.

The error caption uses the Caption text style. `error={true}` only changes the stroke; `error="Enter a date"` also shows the caption.

## Sizes

Heights match buttons. Padding, gap, text and icons are the same for every size; only the height and the label change.

| Size | Height | Padding X | Gap | Text style | Icons | Label |
| --- | --- | --- | --- | --- | --- | --- |
| `s` | `h-height1-5` (24px) | `px-l` (8px) | `gap-l` | Body M | 16px | `s` |
| `m` (default) | `h-height2` (32px) | `px-l` (8px) | `gap-l` | Body M | 16px | `s` |
| `l` | `h-height3` (48px) | `px-l` (8px) | `gap-l` | Body M | 16px | `m` |

## Width

Inputs fill their container (`w-full`). Set the width on the container (`max-w-width23`), not the input.

## SelectInput

- Same box, sizes, label, error and disabled states as `Input`. It can have a leading icon; the trailing icon is always the `expand-down` arrow, which turns over while the list is open.
- Shows the selected option's label, or `placeholder` in `on-surface-muted`.
- Clicking opens a list of `options` in a dropdown `Container` (width23, or the width of the input when it is wider, 640px max height); picking one closes it. The selected option has a `done` check in `on-surface-accent`.
- The list lies over the page (`FloatingPopup`, `src/lib/floating.tsx`), so a card or panel around the input never cuts it off. It opens `s` under the input, or above it when it doesn't fit under it and there is more room above.
- Options can have an `icon`, when options of different kinds share the list (formulas and variables), and a `description` (double items). Give them to all options or to none. The box shows the selected option's icon in place of the leading icon.
- `search` (its placeholder) puts a size `s` search field over the list. Use it for more than 8 options. It finds options by label and description; "No matches" when there are none.
- Keyboard: Enter or Space opens the list with the focus on the selected option (else the first); Up, Down, Home and End move, Enter picks. With `search` the focus starts in the search field: Enter picks the first match, Down goes to the list. Escape closes the list and Tab closes it and moves on from the input. A click outside closes it too.

## TextArea

- Same box as an `m` input: `surface`, 1px stroke, `rounded-md`, `px-l`, Body M text, `s` label, the same states and error caption. No icons.
- Reserves the height of `rows` text lines (20px each, Body M line height) plus `py-m` (6px) top and bottom. `rows` is 3 by default; set more only when a field needs it (`rows={5}`). Fewer than 3 is not used.
- The height is fixed: it does not grow with the text and cannot be resized. Longer text scrolls inside the box.
- Fills its container like `Input`.

## Rules

- A number with a unit shows it in the box (`unitBefore="$"`, `unitAfter="%"`), never in the label or the placeholder.
- Labels are Title Case: "Lease Start Date". Placeholders are sentence case: "Search properties".
- Use `TextArea` for text that can take more than one line (notes, descriptions, comments), `Input` for everything else.
- An input with a trailing arrow that opens options is always `SelectInput`, never `Input` with `trailingIcon="expand-down"`.
- Use regular icons only (no suffix, 2px stroke), e.g. `search`, `calendar`, `user`.
