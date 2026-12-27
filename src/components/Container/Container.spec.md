# Container

The surface every floating piece of UI sits on: popups, dropdowns, modals and drawer panels. Each has an optional header, a body and an optional footer.

## When to Use

- Any content that floats over the page. Pick the variant by what opens it and how long people stay in it:
- `popup`: a menu or small panel opened from a button. `dropdown`: options opened from a field or a filter.
- `modal`: a decision or a short form that must be finished or cancelled before going on.
- `drawer`: details, comments or a longer task next to the page, which stays visible and usable.
- Not for content that is part of the page (use a `Widget` or place it in the page), and not for something that needs a page of its own (use a template).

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
| `xl` | `width32`: a floating footer with three actions | Not used | Not used |

## Look

| | Popup, dropdown | Modal | Drawer |
| --- | --- | --- | --- |
| Background | `surface` | `surface` | `surface` |
| Stroke | 1px `line` | none | 1px `line` |
| Radius | `rounded-xl` | `rounded-2xl` | `rounded-2xl` |
| Shadow | `shadow-lg` | `shadow-xl` | `shadow-xl` while it lies over the page; none beside it (an `AppShell` side panel from `xl`, where the page narrows for it): stroke only |
| Max height | 640px (`max-h-height40`) | 800px (`max-h-height50`) | none: full height |
| Body padding | `p-l` (same on every side) | `p-l` | `p-l` |
| Body padding under a showing `FloatingFooter` | `pb-height5` | none (`ModalFooter`) | `pb-height5` |

- Body content: `Item`s (in an `ItemGroup`) bring their own padding and hover background inside the body's `p-l`. Plain text in a modal or drawer body adds `px-l`, so it lines up with the header title.
- No strokes between header, body and footer by default. The scroll shades (see Scroll Shades) show where the body continues. A header stroke is an explicit opt-in (`PanelHeader` / `PopupHeader` `divider`); `ModalFooter` never has one.
- Backdrop (modal only): `backdrop` (`alpha-50`) over the whole page. A drawer has none.
- Drawer: `xxl` from the top, right and bottom edges of the page.
- Modal on a short screen: shrinks to fit, `xxl` from the edges.

## Scroll Shades

While the body scrolls, a shade covers each edge that has content hidden past it, so it is clear there is more:

- Top shade: while the body is scrolled down (content hidden above).
- Bottom shade: while more content is below.
- Each is `height1-5` (24px) deep, spans the full body width, and fades from `surface` (the container background) to transparent. It fades in and out with the scroll and is gone at either end of the scroll. It doesn't catch clicks.

The same shades are used by the scrolling `Tooltip` body (fading from `primary`) and the scrolling `Tabs` bar (left and right). They come from one shared helper (`src/lib/scrollShades.tsx`).

## Confirmation Modal

A modal that asks the user to confirm one action ("Delete Property"): `variant="modal"` with `confirmation`, size `s` or `m`. It is short and never scrolls, so:

- No strokes: `PanelHeader` ignores `divider`.
- The header is one line: the title only, no subtitle. The title and the body content are centered (`text-center`).
- The header has no icon buttons: no close button, no `action`. Actions live in the footer only (Cancel and the main button). Escape and a click on the backdrop still call `onClose`.

`PanelHeader` picks this up from the `Container`; it has no prop for it.

## Structure

1. Header (`header`, optional): stays at the top. `PanelHeader` for a modal or drawer, `PopupHeader` for a popup or dropdown (see Header).
2. Body (`children`): scrolls when the container reaches its max height, with scroll shades on the edges that have hidden content.
   With `scroll={false}` the body neither scrolls nor gets padding: its content fills it and scrolls itself, with its own shades (a `MessageScroller` in a `ThreadPanel`).
3. Footer (`footer`, optional): `ModalFooter` for a modal, under the body and always visible. `FloatingFooter` for a popup, dropdown or drawer: over the body, `xxl` from the container edges, only while items are selected (see Footer). While it shows, the body gets `height5` bottom padding so the last items can scroll out from under it. `PopupFooter` for a popup or dropdown with one action for the whole list: under the body and always visible.

## Behavior

- Modal and drawer: shown while `open` (default `true`). Escape calls `onClose`. Focus moves into the container on open and back on close. Renders `role="dialog"`; name it with `aria-labelledby` pointing at the header title (`PanelHeader` `titleId`), or with `aria-label`.
- Modal: a click on the backdrop also calls `onClose`; the page under it does not scroll (`aria-modal`).
- Drawer: the page next to it stays usable and scrolls; close it with Escape or a control inside it.
- `confirmation` (modal only) makes a confirmation modal (see above). Ignored on other variants.
- `inline` renders a modal or drawer in place, without the backdrop or fixed position: a side panel next to the page (`AppShell` `panel`), previews and docs. An inline drawer with `onClose` also closes on Escape, once nothing is open over it and while people are not typing in a field.
- Popup and dropdown only draw the surface. The component that opens them positions them and closes them (outside click, Escape), as `SelectInput` does.

## Rules

- Floating UI always sits in a `Container`; never rebuild the surface with your own border, radius or shadow.
- Don't add strokes to mark a scrolling body; the shades do that. Use a header `divider` only when it is explicitly specified.
- Headers are always `PanelHeader` (modal, drawer) or `PopupHeader` (popup, dropdown); never build your own.
- Rows in a body are `Item`s in an `ItemGroup` (one variant per list); never build your own rows.
- A modal that only confirms one action is a confirmation modal (`confirmation`): one title line in the header (no subtitle), no header icon buttons, actions in the footer only.
- Footers are always `ModalFooter` (modal) or `FloatingFooter` (popup, dropdown, drawer), or `PopupFooter` (popup, dropdown) for one action for the whole list; never build your own.
- Pick the width from the size table; never set your own width. Two exceptions: a dropdown grows to the width of its field when the field is wider (`min-w-full`), and a popup on a narrow screen may be capped at the width of the area it opens in (`max-w-full`, with its positioning wrapper spanning that area), so it never runs off the page.
