# RadioButton

Picks exactly one option from a set. Two parts:

- **`RadioButton`**: a 16px circle with an optional title after it. Has a `value`.
- **`RadioGroup`**: radio buttons under one `Label`. Holds the selected value (`value` + `onChange`, or `defaultValue`) and the shared `name`.

## When to Use

- Exactly one option from 2 to 5 that are worth comparing side by side.
- Use `SelectInput` instead for more options or little space, `Checkbox` for any number of options, and `Switch` for On or Off.

## Structure

1. Circle: `size-height1` (16px), `rounded-full`, 1px stroke
2. Title (`title`, optional): after the circle, `gap-l`. Without a title, set `aria-label`.

## Title text

| `textSize` | Text style | Use |
| --- | --- | --- |
| `m` (default) | Body M, regular | Everywhere by default |
| `s` | Body S, regular | Only when asked for explicitly |

Title color is `on-surface` (`on-surface-disabled` when disabled).

## States

| State | Circle |
| --- | --- |
| Off | `surface` background, `line` stroke |
| Off, hover | `line-strong` stroke |
| On | filled `on-surface-accent`, 6px `on-accent` dot in the center |
| Focused (keyboard) | 2px `line-accent` outline, 2px offset |
| Disabled, Off | `surface-disabled` background, `line-disabled` stroke |
| Disabled, On | filled `on-surface-disabled` |

`disabled` on `RadioGroup` disables every radio button in it.

## Group

Same layout as `CheckboxGroup`: `Label` above (size `s` by default), `mb-s` under it, options stacked with `gap-l` or in a row with `direction="horizontal"`. Arrow keys move between options.

## Rules

- Always use radio buttons in a `RadioGroup`, with one option On by default when there is a sensible default.
- Titles are sentence case: "Monthly report".
