# Button

Triggers an action. For navigation, use a link instead.

Four parts:

- **`Button`**: a button with a label and optional slots.
- **`IconButton`**: one icon, no label, always square.
- **`ButtonGroup`**: segmented outline buttons.
- **`FavoriteButton`**: the favorite (star) toggle.

## When to Use

- An action in the place where people are: save, add, export, open a popup.
- Use a link to go to another page, `Tabs` to switch views, a `Switch` for a setting that is On or Off, and a `ghost` `Badge` for an action inside a table cell.

## Structure

`Button` slots, in this order:

1. Leading icon (`leadingIcon`)
2. Label (`children`, required)
3. Shortcut (`shortcut`): the `Shortcut` component, one key or a `ShortcutGroup` combination
4. Counter badge (`counter`): the `Badge` component as a counter (`secondary`). On filled variants (`primary`, `accent`, `success`, `warning`, `danger`, `discovery`), where the light `secondary` tint would disappear, it is an `outline` badge instead (as the count in a `FloatingFooter`)
5. Trailing icon (`trailingIcon`)
6. Colored dot (`dot`): on the top right corner, centered on it so it overlaps the button edge

**Default: label only.** When a button is asked for without other details, use just the label in an `outline` button, size `m`.

`IconButton` has one icon (`icon`) and an optional colored dot. It has no visible label, so `label` is required: it is the accessible name and the tooltip. Icon buttons are always square (width = height).

## Variants

`outline` is the default when no variant is given.

| Variant | Use for | Tokens |
| --- | --- | --- |
| `primary` | The main action on a page or dialog. One per view. | `primary-*`, `on-primary-*` |
| `outline` (default) | Most actions. Has a 1px `line` stroke. Can be segmented and can be a toggle. | `outline-*`, `on-outline-*`, `line` |
| `ghost` | Low-emphasis actions in toolbars, tables, cards. | `ghost-*`, `on-ghost-*` |
| `ghost-action` | Low-emphasis actions that should read as links or actions (accent text). | `ghost-action-*`, `on-ghost-action-*` |
| `accent` | Highlighted, non-primary actions. | `accent-*`, `on-accent-*` |
| `success` | Confirming actions (approve, complete). | `success-*`, `on-success-*` |
| `warning` | Actions that need attention. | `warning-*`, `on-warning-*` |
| `danger` | Destructive actions (delete, remove, archive). | `danger-*`, `on-danger-*` |
| `discovery` | New or AI features. | `discovery-*`, `on-discovery-*` |

### Segmented (`ButtonGroup`)

Outline buttons can be joined into one segmented control. Segments are separated by a 1px `line` stroke (the shared border of neighbours). Inner corners are square, outer corners `rounded-md`. Every button inside a group is `outline`, whatever its `variant`, and takes the group's `size`. Segments can be `Button` or `IconButton`, and can be toggles.

### Toggle

An `outline` button (or icon button) with `pressed` set is a toggle button with two states:

- **Off** (`pressed={false}`): regular `outline` colors.
- **On** (`pressed={true}`): `secondary-*` / `on-secondary-*` colors. The stroke stays `line`.

`pressed` sets `aria-pressed`. It is ignored on other variants.

### Favorite (`FavoriteButton`)

A `ghost` `IconButton`, size `s` by default, that marks a page as a favorite. A click switches it.

| State | Icon | Icon color | Label |
| --- | --- | --- | --- |
| Off (`favorite={false}`) | `star` | `on-ghost` | Add to Favorites |
| On (`favorite`) | `star-fill` | `on-surface-warning` | Remove From Favorites |

Hover and pressed backgrounds are the `ghost` ones in both states. The filled star is an exception to regular-only icons. Every favorite toggle uses this component.

## Sizes

Heights use height tokens. Padding and gaps use spacing tokens only.

| Size | Height | Padding X | Gap | Text style | Icon | Shortcut | Counter |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `xs` (IconButton only) | `h-height1-25` (20px) | none (square) | | | 12px | | |
| `s` | `h-height1-5` (24px) | `px-l` (8px) | `gap-s` (4px) | `text-body-s` (12/16) | 16px | `xxs` | `xxs` |
| `m` (default) | `h-height2` (32px) | `px-xl` (12px) | `gap-l` (8px) | `text-body-m` (14/20) | 16px | `xs` | `xs` |
| `l` | `h-height3` (48px) | `px-xxl` (16px) | `gap-l` (8px) | `text-body-l` (16/24) | 20px | `s` | `s` |

Labels are medium weight (`font-medium`) in every size. Icon buttons are `size-height*` squares of the same heights. Corners are `rounded-md`. No shadows.

Exception: `IconButton` `round` gives full radius (`rounded-full`). Use it only for the close button inside the `Toast` countdown ring, where square corners would cut into the ring.

## Colored Dot

`dot` adds an 8px (`size-2`) round dot centered on the top right corner, so it overlaps the button edge, with a 2px `surface` ring to separate it from the button. `dot` (or `dot="danger"`) is `bg-danger`; other colors: `accent`, `success`, `warning`, `discovery`. It is decorative: say what it means in the label or nearby text.

## States

Each variant uses its own background token (`bg-primary`) and text token (`text-on-primary`), with `-hover`, `-pressed` and `-disabled` versions.

- **Hover / pressed:** `bg-*-hover` / `bg-*-pressed` with matching `text-on-*-hover` / `text-on-*-pressed`.
- **Focus:** 2px `line-accent` outline, offset 2px, keyboard only (`focus-visible`).
- **Disabled:** `bg-*-disabled` / `text-on-*-disabled`, `not-allowed` cursor; outline uses `line-disabled` for the stroke. `accent`, `success`, `warning`, `danger` and `discovery` have no disabled tokens, so they use `secondary-disabled` / `on-secondary-disabled` (as Badge does).
- **Toggle Off / On:** see Toggle.

## Props

- `Button`: `children` (label), `variant`, `size`, `leadingIcon`, `shortcut`, `counter`, `trailingIcon`, `dot`, `pressed`, `fullWidth`, plus all native `<button>` attributes. `type` defaults to `button`.
- `IconButton`: `icon`, `label`, `variant`, `size`, `dot`, `pressed`, `round` (toast close button only), plus native `<button>` attributes.
- `FavoriteButton`: `favorite`, `onChange` (gets the new state), `size`, plus native `<button>` attributes.
- `ButtonGroup`: `children`, `size`, `label` (accessible name of the group).

Icons are names from the Icons tab (`leadingIcon="add-round"`). Use the regular style (2px stroke); never mix icon styles. The only exceptions are the filled star of an On `FavoriteButton` and the filled pin of a pinned `ItemPin`.

## Rules

- Labels use Title Case ("Save Changes", "Add to Portfolio"), as in the capitalization rules (`src/docs/guidelines/capitalization.md`, Text Styles tab on the homepage).
- Label starts with a verb: "Save Changes", not "OK".
- One `primary` button per view.
- Add slots only when they carry information; a plain label is the default.
- Icon buttons always have a `label`.
