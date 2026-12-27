# Item

A row in a list: optional media, one or two lines of text, optional actions. Use it for rows in containers (popup, dropdown, modal, drawer), menus and settings lists. Based on [shadcn/ui Item](https://ui.shadcn.com/docs/components/base/item), with sRE tokens. One size.

## When to Use

- Rows of a list in a popup, dropdown, modal or drawer, in menus and in settings.
- Use a `Table` instead when records have several values to compare by column, and `NavigationItem` in the main menu.

## Parts

| Part | Use |
| --- | --- |
| `Item` | The row. Wraps the parts below. |
| `ItemMedia` | Leading icon, icon tile, image, `Avatar` or selection control (`Checkbox`, `RadioButton`). |
| `ItemContent` | Text column. Takes the free width; a second `ItemContent` after it (e.g. a value) fits its content. |
| `ItemTitle` | First text line: `text-body-m`, regular weight, `on-surface`, sentence case. |
| `ItemDescription` | Second text line: `text-body-s`, `on-surface-muted`. Not used in `single` items. |
| `ItemTrigger` | Makes a whole `div` item one button while its `ItemActions` hold controls of their own: an invisible button over the item, under the actions. First in the item, named with `aria-label`; `onClick` goes on the `Item`. |
| `ItemActions` | Trailing controls: icon buttons, badges, a switch, a chevron. |
| `ItemGroup` | A list of items (`role="list"`). Its `variant` applies to every item in it. |
| `ItemPin` | Pin toggle in `ItemActions`, before a count badge, so the counts stay in line at the right end: a size `s` `ghost` icon button in the `ghost` colors. Not pinned: `pin-1`; it shows while people hover the item or focus it with the keyboard, and keeps its room; on a touch screen it always shows. Pinned: `pined-fill`, always visible. Label: Pin, Unpin. |
| `ItemGroupLabel` | Heading of one group when a list is split into groups (Periods and Values; legal entities by asset): `text-body-s` medium, `on-surface-muted`, `px-l pt-s pb-xs`, one line (truncates). Title Case, like the section titles of the menu. Never `text-caps`: that style is for table column headers. |
| `ItemSeparator` | 1px `line` divider between items. |

## Variants

| `variant` | Text | Height | Overflow |
| --- | --- | --- | --- |
| `single` (default) | 1 line (title) | Fixed, `h-height2` (32px) | Title truncates |
| `double` | 2 lines (title, description) | Fixed, `h-height3` (48px) | Each line truncates |
| `multiline` | 2 texts (title, description) | Flexible, at least `h-height3`, `py-m` | Both wrap onto as many lines as they need |

- Never mix variants in one list. Put the items in an `ItemGroup` and set the variant on the group; every item in it uses that variant.
- In `single` and `double` items, media, text and actions are centered vertically. In `multiline` items, media and actions line up with the first text line.

## Look

| | |
| --- | --- |
| Padding X | `px-l` |
| Gap | `gap-l` between media, text and actions |
| Radius | `rounded-md` |
| Background | transparent |

## Media

| `ItemMedia` `variant` | Look | Variants |
| --- | --- | --- |
| `default` | The content as is: a 16px `Icon` in `on-surface-muted`, a `Checkbox`, a `RadioButton` | All |
| `icon` | `height2` (32px) tile, `rounded-sm`, 1px `line` stroke, `surface-muted` background, 16px `Icon` in `on-surface` | `double`, `multiline` |
| `image` | `height2` (32px) `Image`: a photo cropped to fill, or its placeholder (`placeholder="asset"` for asset photos), `rounded-sm` | `double`, `multiline` |
| `avatar` | An `Avatar` for a person: size `xs` (20px) in `single` items, `m` (32px) in `double` and `multiline` items | All |

## Element (`as`)

- `div` (default): static row.
- `a` (with `href`) or `button`: the whole item is one link or button.
- `label`: the whole item toggles the `Checkbox`, `RadioButton` or `Switch` inside it (in `ItemMedia` or `ItemActions`). The control's own label is dropped, so labels never nest; the item text names the control.

## States

| State | Look |
| --- | --- |
| Default | Transparent |
| Hover (clickable items) | `ghost-hover` background |
| Pressed (clickable items) | `ghost-pressed` background |
| Focus (keyboard) | 2px `line-accent` outline |
| Selected (`selected`) | `surface-accent` background, no hover. Links get `aria-current` |
| Disabled (`disabled`) | Text `on-surface-disabled`, no hover, `cursor-not-allowed`; a `button` item is disabled |

Items are clickable when `as` is `a`, `button` or `label`, or when they have `onClick`.

## Props

- `Item`: `variant` (ignored inside an `ItemGroup`), `as`, `href`, `selected`, `disabled`, plus native attributes.
- `ItemGroup`: `variant`, plus native `<div>` attributes.
- `ItemMedia`: `variant`, plus native `<div>` attributes.
- `ItemContent`, `ItemTitle`, `ItemActions`, `ItemGroupLabel`, `ItemSeparator`: native `<div>` attributes. `ItemDescription`: native `<p>` attributes.

## Rules

- Both texts are always Noto Sans: Body M, then Body S, references and other keys included. Never a monospace font or another text style.
- Rows in a container body, menus and settings lists are `Item`s; never build your own rows.
- One variant per list: set it on the `ItemGroup`.
- Groups in one list: an `ItemGroupLabel` and an `ItemGroup` per group, an `ItemSeparator` before every group after the first. Every group uses the same variant.
- Both text lines of an item are regular weight; only group headings are medium. Text in sentence case, button text in Title Case.
- One click target per item: either the item is a link, button or label, or its actions are. The exception is a list people pick from whose items also have a favorite or pin toggle (the objects of a `FilterBadge`, the list of an `EditorPage`): a `label` item, or a `div` item with an `ItemTrigger`, never a button inside a button.
- Rows for people (tenants, owners, managers) lead with an `Avatar` in `ItemMedia variant="avatar"`.
- Selectable rows (with a `Checkbox`) use `as="label"` and `selected` while checked.
- Use only regular-style icons (2px stroke). The exceptions are the filled pin of a pinned item and the filled star of a favorite.
