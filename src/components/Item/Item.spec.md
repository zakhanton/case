# Item

A row of content: optional media, a title and description, optional actions. Use it for list rows in containers (popup, dropdown, modal, drawer), menus, settings rows and small cards. Based on [shadcn/ui Item](https://ui.shadcn.com/docs/components/base/item), with sRE tokens.

## Parts

| Part | Use |
| --- | --- |
| `Item` | The row. Wraps the parts below. |
| `ItemMedia` | Leading icon, icon tile, image or selection control (`Checkbox`, `RadioButton`). |
| `ItemContent` | Column with the title and description. Takes the free width; a second `ItemContent` after it (e.g. a value) fits its content. |
| `ItemTitle` | `text-body-m`, medium weight, sentence case. |
| `ItemDescription` | `text-body-s`, `on-surface-muted`, at most 2 lines. |
| `ItemActions` | Trailing controls: icon buttons, buttons, badges, a switch, a chevron. |
| `ItemHeader`, `ItemFooter` | Full-width rows above or under the media and content. |
| `ItemGroup` | A list of items (`role="list"`). `gap`: none (default) or `s`. |
| `ItemSeparator` | 1px `line` divider between items. |

## Variants

| `variant` | Look | Use |
| --- | --- | --- |
| `default` | Transparent | Rows in a list or container body |
| `outline` | 1px `line` stroke | Standalone items and small cards |
| `muted` | `surface-muted` background | Items that stand out from a `surface` background |

## Sizes

| `size` | Padding | Gap | Use |
| --- | --- | --- | --- |
| `s` | `px-l py-m`, min `height2` (32px) | `gap-l` | Rows in popups, dropdowns and menus |
| `m` (default) | `p-l` | `gap-xl` | Lists in modals and drawers |
| `l` | `p-xxl` | `gap-xxl` | Standalone items and cards |

All sizes: `rounded-md`, text `on-surface`. Inside a container body (`px-l`), `s` and `m` items line their text up with the panel header title.

## Media

| `ItemMedia` `variant` | Look |
| --- | --- |
| `default` | The content as is: an `Icon` in `on-surface-muted`, a `Checkbox`, a `RadioButton` |
| `icon` | `height2` (32px) tile, `rounded-sm`, 1px `line` stroke, `surface-muted` background, 16px `Icon` in `on-surface` |
| `image` | 40px image, cropped to fill, `rounded-sm` |

When the item has a description, the media moves to the top, next to the title.

## Element (`as`)

- `div` (default): static row.
- `a` (with `href`) or `button`: the whole item is one link or button.
- `label`: the whole item toggles the `Checkbox`, `RadioButton` or `Switch` inside it (in `ItemMedia` or `ItemActions`). The control's own label is dropped, so labels never nest; the item text names the control.

## States

| State | Look |
| --- | --- |
| Default | Variant background |
| Hover (clickable items) | `ghost-hover` background |
| Pressed (clickable items) | `ghost-pressed` background |
| Focus (keyboard) | 2px `line-accent` outline |
| Selected (`selected`) | `surface-accent` background (and `line-accent` stroke on `outline`), no hover. Links get `aria-current` |
| Disabled (`disabled`) | Text and description `on-surface-disabled`, no hover, `cursor-not-allowed`; a `button` item is disabled |

Items are clickable when `as` is `a`, `button` or `label`, or when they have `onClick`.

## Props

- `Item`: `variant`, `size`, `as`, `href`, `selected`, `disabled`, plus native attributes.
- `ItemMedia`: `variant`, plus native `<div>` attributes.
- `ItemGroup`: `gap`, plus native `<div>` attributes.
- `ItemContent`, `ItemTitle`, `ItemActions`, `ItemHeader`, `ItemFooter`, `ItemSeparator`: native `<div>` attributes. `ItemDescription`: native `<p>` attributes.

## Rules

- Rows in a container body, menus and settings lists are `Item`s; never build your own rows.
- Size `s` in popups and dropdowns, `m` in modals and drawers.
- Title in sentence case, button text in Title Case.
- One click target per item: either the item is a link, button or label, or its actions are. Never both.
- Selectable rows (with a `Checkbox`) use `as="label"` and `selected` while checked.
- Use only regular-style icons (2px stroke).
