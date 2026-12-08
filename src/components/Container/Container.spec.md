# Container

The surface every floating piece of UI sits on: popups, dropdowns, modals and drawer panels. Each has an optional header, a body and an optional footer.

## Variants

| `variant` | Use | Position |
| --- | --- | --- |
| `popup` (default) | Menus and small panels opened from a button | Next to what opened it; the parent positions it |
| `dropdown` | Options opened from a field, like `SelectInput` | Under the field; the parent positions it |
| `modal` | Confirmations and settings that block the page | Centered over a darkening backdrop |
| `drawer` | Details and side panels | Right side of the page, over it, with a darkening backdrop |

## Sizes

| `size` | Popup, dropdown | Modal, drawer |
| --- | --- | --- |
| `s` | `width15` | `width23`: small confirmation modal |
| `m` (default) | `width23` | `width30`: default confirmation modal, default drawer |
| `l` | `width30` | `width40`: modal with settings, large drawer |

## Look

| | Popup, dropdown | Modal | Drawer |
| --- | --- | --- | --- |
| Background | `surface` | `surface` | `surface` |
| Stroke | 1px `line` | none | none |
| Radius | `rounded-xl` | `rounded-2xl` | `rounded-2xl` |
| Shadow | `shadow-lg` | `shadow-xl` | `shadow-xl` |
| Max height | 640px (`max-h-height40`) | 800px (`max-h-height50`) | none: full height |
| Body padding | `py-s` (lists run edge to edge) | `p-xxl` | `p-xxl` |

- Backdrop (modal and drawer): `backdrop` (`alpha-40`) over the whole page.
- Drawer: `xxl` from the top, right and bottom edges of the page.
- Modal on a short screen: shrinks to fit, `xxl` from the edges.

## Structure

1. Header (`header`, optional): stays at the top.
2. Body (`children`): scrolls when the container reaches its max height.
3. Footer (`footer`, optional): stays at the bottom.

Header and footer are placeholder slots until their components are specified.

## Behavior

- Modal and drawer: shown while `open` (default `true`). Escape or a click on the backdrop calls `onClose`. Focus moves into the container on open and back on close; the page under it does not scroll. Renders `role="dialog"` with `aria-modal`; give it `aria-label` or `aria-labelledby`.
- `inline` renders a modal or drawer in place, without the backdrop, for previews and docs.
- Popup and dropdown only draw the surface. The component that opens them positions them and closes them (outside click, Escape), as `SelectInput` does.

## Rules

- Floating UI always sits in a `Container`; never rebuild the surface with your own border, radius or shadow.
- Pick the width from the size table; never set your own width. The one exception: a dropdown grows to the width of its field when the field is wider (`min-w-full`).
