# Switch

Turns a setting On or Off right away, with no Save step.

## When to Use

- One setting that turns On or Off right away.
- Use a `Checkbox` instead when the change waits for Save, or to pick several options from a set.

## Structure

1. Track: 28×16 (`w-7`, `h-height1`), `rounded-full`, 1px stroke, with a 10px knob
2. Title (`title`, optional): after the switch, `gap-l`. Without a title, set `aria-label`.

## Title text

| `textSize` | Text style | Use |
| --- | --- | --- |
| `m` (default) | Body M, regular | Everywhere by default |
| `s` | Body S, regular | Only when asked for explicitly |

Title color is `on-surface` (`on-surface-disabled` when disabled).

## States

| State | Track | Knob |
| --- | --- | --- |
| Off | `surface` background, `line` stroke | `on-surface-muted`, left |
| Off, hover | `line-strong` stroke | same |
| On (`checked`) | filled `on-surface-accent` | `on-accent`, right |
| Focused (keyboard) | 2px `line-accent` outline, 2px offset | |
| Disabled, Off | `surface-disabled` background, `line-disabled` stroke | `on-surface-disabled` |
| Disabled, On | filled `on-surface-disabled` | `on-accent` |

Renders a checkbox with `role="switch"`. Works controlled (`checked` + `onChange`) or uncontrolled (`defaultChecked`).

## Rules

- Titles are sentence case and name the setting, not the action: "Email notifications", not "Turn on emails".
- For choices that take effect on Save, use `Checkbox`.
