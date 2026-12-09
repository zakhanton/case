# Container

The surface every floating piece of UI sits on: popups, dropdowns, modals and drawer panels. Each has an optional header, a body and an optional footer.

## Variants

| `variant` | Use | Position |
| --- | --- | --- |
| `popup` (default) | Menus and small panels opened from a button | Next to what opened it; the parent positions it |
| `dropdown` | Options opened from a field, like `SelectInput` | Under the field; the parent positions it |
| `modal` | Confirmations and settings that block the page | Centered over a darkening backdrop |
| `drawer` | Details and side panels | Right side of the page, over it, no backdrop |

## Sizes

| `size` | Popup, dropdown | Modal | Drawer |
| --- | --- | --- | --- |
| `s` | `width15` | `width23`: small confirmation | none (falls back to `m`) |
| `m` (default) | `width23` | `width30`: default confirmation | `width30` |
| `l` | `width30` | `width40`: settings | `width40` |

## Look

| | Popup, dropdown | Modal | Drawer |
| --- | --- | --- | --- |
| Background | `surface` | `surface` | `surface` |
| Stroke | 1px `line` | none | none |
| Radius | `rounded-xl` | `rounded-2xl` | `rounded-2xl` |
| Shadow | `shadow-lg` | `shadow-xl` | `shadow-xl` |
| Max height | 640px (`max-h-height40`) | 800px (`max-h-height50`) | none: full height |
| Body padding | `py-s` (lists run edge to edge) | `p-xxl` | `p-xxl` |

- Backdrop (modal only): `backdrop` (`alpha-50`) over the whole page. A drawer has none.
- Drawer: `xxl` from the top, right and bottom edges of the page.
- Modal on a short screen: shrinks to fit, `xxl` from the edges.

## Structure

1. Header (`header`, optional): stays at the top. `PanelHeader` for a modal or drawer, `PopupHeader` for a popup or dropdown (see Header).
2. Body (`children`): scrolls when the container reaches its max height.
3. Footer (`footer`, optional): `ModalFooter` for a modal, under the body and always visible. `FloatingFooter` for a popup, dropdown or drawer: over the body, `xxl` from the container edges, only while items are selected (see Footer).

## Behavior

- Modal and drawer: shown while `open` (default `true`). Escape calls `onClose`. Focus moves into the container on open and back on close. Renders `role="dialog"`; name it with `aria-labelledby` pointing at the header title (`PanelHeader` `titleId`), or with `aria-label`.
- Modal: a click on the backdrop also calls `onClose`; the page under it does not scroll (`aria-modal`).
- Drawer: the page next to it stays usable and scrolls; close it with Escape or a control inside it.
- `inline` renders a modal or drawer in place, without the backdrop or fixed position, for previews and docs.
- Popup and dropdown only draw the surface. The component that opens them positions them and closes them (outside click, Escape), as `SelectInput` does.

## Rules

- Floating UI always sits in a `Container`; never rebuild the surface with your own border, radius or shadow.
- Headers are always `PanelHeader` (modal, drawer) or `PopupHeader` (popup, dropdown); never build your own.
- Footers are always `ModalFooter` (modal) or `FloatingFooter` (popup, dropdown, drawer); never build your own.
- Pick the width from the size table; never set your own width. The one exception: a dropdown grows to the width of its field when the field is wider (`min-w-full`).
