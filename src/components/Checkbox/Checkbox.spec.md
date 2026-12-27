# Checkbox

Turns an option On or Off, usually as one of a set where any number can be On. Two parts:

- **`Checkbox`**: a 16px box with an optional title after it.
- **`CheckboxGroup`**: checkboxes under one `Label` (a `fieldset` with the label as its `legend`).

## When to Use

- Any number of options from a set, rows to select, or one yes or no choice in a form that is saved.
- Use `RadioButton` instead for exactly one option, `Switch` for a setting that applies right away, and `SelectInput` for one option from a long list.

## Structure

1. Box: `size-height1` (16px), `rounded-sm`, 1px stroke
2. Title (`title`, optional): after the box, `gap-l`. Without a title, set `aria-label`.

## Title text

| `textSize` | Text style | Use |
| --- | --- | --- |
| `m` (default) | Body M, regular | Everywhere by default |
| `s` | Body S, regular | Only when asked for explicitly |

Title color is `on-surface` (`on-surface-disabled` when disabled). The box lines up with the first line of the title.

## States

| State | Box |
| --- | --- |
| Off | `surface` background, `line` stroke |
| Off, hover | `line-strong` stroke |
| On (`checked`) | filled `on-surface-accent`, `done` check in `on-accent` |
| Indeterminate (`indeterminate`) | filled `on-surface-accent`, dash in `on-accent`. For a parent whose nested options are partly On. |
| Focused (keyboard) | 2px `line-accent` outline, 2px offset |
| Disabled, Off | `surface-disabled` background, `line-disabled` stroke |
| Disabled, On | filled `on-surface-disabled` |

Works controlled (`checked` + `onChange`) or uncontrolled (`defaultChecked`).

## Numeric checkbox

Use it when some options must be selected in a specific order (e.g. the order of columns in an export, or properties in a report). Pass `order`: when On, the box shows that number instead of the check mark, in the Caption text style, `on-accent`. Off, it looks like a regular checkbox.

Numbering is up to the parent: the first option checked is 1, the next 2, and so on. Unchecking an option removes it and renumbers the ones after it, so the numbers always run 1…n without gaps. Don't mix numeric and regular checkboxes in one group.

## Group

`CheckboxGroup` puts a `Label` (size `s` by default, `labelSize` to change it) above its checkboxes, `mb-s` under the label. Options stack with `gap-l`; `direction="horizontal"` puts them in a row (`gap-x-xxl`). `RadioGroup` uses the same layout.

## Rules

- Titles are sentence case: "Include archived properties".
- Use a checkbox for choices that take effect on Save. For a setting that applies right away, use `Switch`.
