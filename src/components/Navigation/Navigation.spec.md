# Navigation

The main navigation of the portal: a full-height menu on the left of every page. A header with the logo, a scrolling list of grouped items, and a fixed bottom part. It can be expanded (labels) or collapsed (icon-only rail). Dashboard types open a submenu panel beside it; Settings replaces it with its own menu.

## When to Use

- Once per page, on the left, for moving between the portal's sections.
- Not for navigation inside a page: use `Tabs`.

## Parts

| Part | Use |
| --- | --- |
| `Navigation` | The menu. `collapsed` / `defaultCollapsed` / `onCollapsedChange`; `submenu` slot for a `NavigationSubmenu`. `bg-surface`, 1px `line` right stroke, full height. |
| `NavigationHeader` | Top, `height4` (64px). Holds a `NavigationBrand`, or a `NavigationBack` in the Settings menu. |
| `NavigationBrand` | Logo mark (`height2` square) and product name (Header 5). Collapsed: the mark only. |
| `NavigationBack` | "Back to Menu": outline `s` `Button` with `expand-left`. Collapsed: outline `s` `IconButton` with a tooltip. |
| `NavigationContent` | The middle. Scrolls, with scroll shades at the edges that have hidden items. |
| `NavigationGroup` | A section with an optional `label`, sentence case (Body S, `on-surface-muted`). Collapsed: a 1px `line` divider instead of the label. |
| `NavigationItem` | One row (an `Item`, `single`, `height2`): icon, label, optional `count` (`countVariant`, `notify`), `tag` or submenu chevron. |
| `NavigationFooter` | The fixed bottom part. Never scrolls; 1px `line` top stroke. |
| `NavigationUser` | Signed-in person: `Avatar` `m`, name and role (a `double` `Item`). Collapsed: `Avatar` `s` with the name as a tooltip. |
| `NavigationCollapse` | Last footer item: "Collapse Menu" (`arrow-left-long`) / "Expand Menu" (`arrow-right-long`). |
| `NavigationSubmenu` | Panel beside the menu for one dashboard type: title (Header 4) and close button, action buttons, groups. |
| `NavigationSubmenuGroup` | Muted heading (icon, name) with an optional favorite star toggle, then its items. |
| `NavigationSubmenuItem` | A dashboard: a `single` `Item` with text only. |

## Structure

Top to bottom, as in the portal:

1. Header: logo and product name.
2. Search (no section label). Its behavior is specified later; for now it is a plain item.
3. Dashboards: Portfolio, Asset, Financial, Compare. Each has a counter and a chevron, and opens a submenu.
4. Reports: Workspaces, Templates.
5. Budgets & forecasts: Development, Underwriting, Operational, Forecasting.
6. Partner portal: Assets, Funds, Capital, Documents.
7. Fixed bottom part: Inbox, Reviews, Alert Station (warning count), Settings, user, Help Center, Collapse Menu.

## Expanded and Collapsed

| | Expanded | Collapsed |
| --- | --- | --- |
| Width | `width15` (240px) | `height2` items + `px-xl` on each side (56px) |
| Items | Icon, label, count, chevron | Icon only; the label is a tooltip on the right |
| Counts | `Badge` `xs`: counter (`secondary`), or `warning-muted` | A dot on the icon: `accent` for new items (`notify`, Inbox), `warning` for `countVariant="warning"`; totals (dashboard counts) show nothing |
| Section labels | Body S, `on-surface-muted` | 1px `line` dividers |
| Content | Scrolls with shades | Scrolls with shades; tooltips are portaled (`Tooltip` `portal`), so they are not clipped |

The bottom part is fixed in both: only the middle scrolls.

## Items

- Icons are 16px, regular style, `on-surface`. Labels are Body M, regular weight, Title Case.
- Selected (current page): `surface-accent` background. A dashboard type is selected while one of its dashboards is open.
- Hover and pressed: `ghost-hover` / `ghost-pressed`. Disabled: `on-surface-disabled`, no hover.
- `href` renders a link; otherwise the item is a button.
- `tag`: a small `secondary` `Badge` after the label ("Legacy").

## Dashboards Submenu

- A click on a dashboard type (`submenu` item) opens its `NavigationSubmenu` in the `Navigation` `submenu` slot: beside the menu, full height, `width23` (368px), `shadow-lg`, over the page. The item shows `expanded` (selected background, `aria-expanded`).
- A click on the same type, the close button or Escape closes it. A click on another type switches it.
- Header: title "<Type> Dashboards" (Header 4), ghost `s` close button, 1px `line` bottom stroke.
- Actions: primary `IconButton` `add-round` ("Add Dashboard") and outline `Button` "Show All", size `m`.
- Groups: muted icon and name, a ghost `s` star toggle (on: `ghost-action`), then dashboards. Choosing a dashboard opens it and closes the submenu.
- Favorite dashboards (a "Favorite" type) come in a later iteration.

## Settings Menu

- Settings (in the bottom part) replaces the main menu with the Settings menu: header "Back to Menu", groups Mapping, User management, Builders, Data, Features.
- "Back to Menu" returns to the main menu. The bottom part stays the same, with Settings selected.

## Rules

- One `Navigation` per page, always on the left.
- Only regular icons; menu items and buttons in Title Case, section labels in sentence case.
- The logo and product name in the examples are placeholders.
