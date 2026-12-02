# Button

Triggers an action. For navigation, use a link instead.

## Variants

| Variant     | Use for                                              |
| ----------- | ---------------------------------------------------- |
| `primary`   | The main action on a page or dialog. One per view.   |
| `secondary` | Alternative actions next to a primary button.        |
| `ghost`     | Low-emphasis actions in toolbars, tables, cards.     |
| `danger`    | Destructive actions (delete, remove, archive).       |

## Sizes

| Size | Height      | Padding X   | Text        |
| ---- | ----------- | ----------- | ----------- |
| `sm` | h-8 (32px)  | px-3 (12px) | text-sm     |
| `md` | h-10 (40px) | px-4 (16px) | text-sm     |
| `lg` | h-12 (48px) | px-6 (24px) | text-base   |

## States

- **Hover / active:** darker token (`primary-hover`, `primary-active`).
- **Focus:** 2px `focus` outline, offset 2px, keyboard only (`focus-visible`).
- **Disabled:** 50% opacity, `not-allowed` cursor, no hover change.

## Props

`variant`, `size`, `fullWidth`, `leadingIcon`, `trailingIcon`, plus all native `<button>` attributes. `type` defaults to `button`.

## Rules

- Label is a verb: "Save changes", not "OK".
- Icon-only buttons need an `aria-label`.
