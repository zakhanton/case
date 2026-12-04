# Button

Triggers an action. For navigation, use a link instead.

## Variants

| Variant     | Use for                                            | Tokens                                   |
| ----------- | -------------------------------------------------- | ---------------------------------------- |
| `primary`   | The main action on a page or dialog. One per view. | `primary-*`, `on-primary-*`              |
| `secondary` | Alternative actions next to a primary button.      | `secondary-*`, `on-secondary-*`          |
| `outline`   | Neutral actions that need a visible boundary.      | `outline-*`, `on-outline-*`, `line`      |
| `ghost`     | Low-emphasis actions in toolbars, tables, cards.   | `ghost-*`, `on-ghost-*`                  |
| `danger`    | Destructive actions (delete, remove, archive).     | `danger-*`, `on-danger-*`                |

## Sizes

| Size | Height      | Padding X   | Text style  |
| ---- | ----------- | ----------- | ----------- |
| `sm` | `h-height1-5` (24px) | `px-l` (8px) | `text-body-s` (Body S, 12/16) |
| `md` | `h-height2` (32px) | `px-xl` (12px) | `text-body-m` (Body M, 14/20) |
| `lg` | `h-height3` (48px) | `px-xxl` (16px) | `text-body-l` (Body L, 16/24) |

Labels are medium weight (`font-medium`) in every size. Icon and label are `gap-l` (8px) apart.

## States

Each variant uses its own background token (`bg-primary`) and text token (`text-on-primary`), with `-hover`, `-pressed` and `-disabled` versions.

- **Hover / pressed:** `bg-*-hover` / `bg-*-pressed` with matching `text-on-*-hover` / `text-on-*-pressed`.
- **Focus:** 2px `line-accent` outline, offset 2px, keyboard only (`focus-visible`).
- **Disabled:** `bg-*-disabled` / `text-on-*-disabled`, `not-allowed` cursor. `danger` has no disabled tokens, so it uses `surface-disabled` / `on-surface-disabled`; outline uses `line-disabled`.

## Props

`variant`, `size`, `fullWidth`, `leadingIcon`, `trailingIcon`, plus all native `<button>` attributes. `type` defaults to `button`.

## Rules

- Label is a verb: "Save changes", not "OK".
- Icon-only buttons need an `aria-label`.
