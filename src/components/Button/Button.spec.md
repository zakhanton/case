# Button

Triggers an action. For navigation, use a link instead.

## Variants

| Variant     | Use for                                            | Tokens                  |
| ----------- | -------------------------------------------------- | ----------------------- |
| `primary`   | The main action on a page or dialog. One per view. | `cs-primary-*`          |
| `secondary` | Alternative actions next to a primary button.      | `cs-secondary-*`        |
| `outline`   | Neutral actions that need a visible boundary.      | `cs-outline-*`, `cs-border-default` |
| `ghost`     | Low-emphasis actions in toolbars, tables, cards.   | `cs-ghost-*`            |
| `danger`    | Destructive actions (delete, remove, archive).     | `cs-danger-*`           |

## Sizes

| Size | Height      | Padding X   | Text        |
| ---- | ----------- | ----------- | ----------- |
| `sm` | h-8 (32px)  | px-3 (12px) | text-sm     |
| `md` | h-10 (40px) | px-4 (16px) | text-sm     |
| `lg` | h-12 (48px) | px-6 (24px) | text-base   |

## States

Each variant uses its own `-default`, `-hover`, `-pressed` and `-disabled` background and foreground tokens.

- **Hover / pressed:** `*-background-hover` / `*-background-pressed` and matching foreground.
- **Focus:** 2px `cs-border-accent` outline, offset 2px, keyboard only (`focus-visible`).
- **Disabled:** `*-background-disabled` / `*-foreground-disabled`, `not-allowed` cursor. `danger` has no disabled tokens, so it uses `cs-background-disabled` / `cs-foreground-disabled`; outline uses `cs-border-disabled`.

## Props

`variant`, `size`, `fullWidth`, `leadingIcon`, `trailingIcon`, plus all native `<button>` attributes. `type` defaults to `button`.

## Rules

- Label is a verb: "Save changes", not "OK".
- Icon-only buttons need an `aria-label`.
