# Navigation

The main navigation of the portal: a full-height menu on the left of every page. A header with the logo, a scrolling list of grouped items, and a fixed bottom part. It can be expanded (labels) or collapsed (icon-only rail). Dashboard types open a submenu panel beside it; Settings replaces it with its own menu.

## When to Use

- Once per page, on the left, for moving between the portal's sections.
- Not for navigation inside a page: use `Tabs`.

## Parts

| Part | Use |
| --- | --- |
| `Navigation` | The menu. `collapsed` / `defaultCollapsed` / `onCollapsedChange`; `collapsible={false}` for section menus (Settings); `submenu` slot for a `NavigationSubmenu`. `bg-surface`, 1px `line` right stroke, full height. |
| `NavigationHeader` | Top, `height4` (64px). Holds a `NavigationBrand`, or a `NavigationBack` in the Settings menu. In a drawer it adds a ghost `m` close button (`close-round`, "Close Menu") at the right. |
| `NavigationMenuButton` | Opens the drawer on narrow screens: ghost `m` `IconButton` with the `menu` icon, "Open Menu". The `PageHeader` adds it by itself; it renders nothing outside drawer mode. |
| `NavigationBrand` | Expanded: `fullLogo`, the logo with the name (`<Icon name="logo-full" size={32} />`), or the mark with `name` as Header 5 text. Collapsed: the mark only (`<Icon name="logo" size={32} />`), in the same place. |
| `NavigationBack` | "Back to Menu": outline `s` `Button` with `expand-left`. |
| `NavigationContent` | The middle. Scrolls, with scroll shades at the edges that have hidden items. |
| `NavigationGroup` | A section with an optional `label`, a title in Title Case (Body S, `on-surface-muted`) in a `height1-5` (24px) row. Collapsed: a 1px `line` divider in a row of the same height. |
| `NavigationItem` | One row (an `Item`, `single`, `height2`): icon, label, optional `count` (`countVariant`), `tag` or submenu chevron. |
| `NavigationFooter` | The fixed bottom part of the main menu. Never scrolls; 1px `line` top stroke. Not shown in the Settings menu. |
| `NavigationUser` | Signed-in person: `Avatar` `s`, name and role (a `double` `Item`, `height3`). Collapsed: the same item with the avatar only, name as a tooltip. The avatar is centered where item icons are. |
| `NavigationCollapse` | Last footer item: "Collapse Menu" (`arrow-left-long`) / "Expand Menu" (`arrow-right-long`). |
| `NavigationSubmenu` | Panel beside the menu for one dashboard type or the Inbox: no header; a top row with the action buttons and the close button, then groups. In a drawer it covers the menu instead, with "Back to Menu" (`NavigationBack`) on the left of the top row and the actions on the right. |
| `NavigationSubmenuGroup` | Muted heading (optional icon, name), then its items. |
| `NavigationSubmenuItem` | A dashboard: a `single` `Item` with text only. |

## Structure

Top to bottom, as in the portal:

1. Header: logo and product name.
2. Search (no section label). Its behavior is specified later; for now it is a plain item.
3. Dashboards: Portfolio, Object, Financial, Compare. Each has a chevron (no counter) and opens a submenu.
4. Reports: Workspaces, Templates.
5. Budgets & Forecasts: Development, Underwriting, Operational, Forecasting.
6. Partner Portal: Assets, Funds, Capital, Documents.
7. Fixed bottom part: Inbox (`accent` count), Reviews, Alert Station (`warning` count), Settings, Help Center, user, Collapse Menu.

## Expanded and Collapsed

Only the main menu can collapse. Section menus (Settings) and submenu panels are always expanded.

| | Expanded | Collapsed |
| --- | --- | --- |
| Width | `width20` (320px) | `height2` items + `px-xl` on each side (56px) |
| Items | Icon, label, count, chevron | Icon only; the label is a tooltip on the right |
| Counts | `Badge` `xs` by `countVariant`: `default` `secondary` counter (a total), `accent` `accent-muted` (new items, Inbox), `warning` `warning-muted` (Alert Station) | A dot on the icon: `accent` or `warning`; `default` counts show nothing |
| Section labels | Body S, `on-surface-muted` | 1px `line` dividers |
| Content | Scrolls with shades | Scrolls with shades; tooltips are portaled (`Tooltip` `portal`), so they are not clipped |

The bottom part is fixed in both: only the middle scrolls.

Two ways to switch:

- **Handle:** a small grip on the menu's right stroke, like the handle of a table's pinned column: `line-strong`, `height1` tall, `xs` wide, `rounded-full`, centered in the header row to the right of the logo, in both states. A click switches; it doesn't drag. On hover it turns `line-accent`, with a `w-resize` (collapse) or `e-resize` (expand) cursor and the native tooltip "Collapse Menu" / "Expand Menu". Only the grip reacts, in a hit area `height1-5` (24px) tall and `xl` (12px) wide: the rest of the edge is not a control, so nobody collapses the menu by accident. It is a button: keyboard focus shows the same color, Enter or Space switches. With a submenu open it still collapses the main menu only; the submenu keeps its width.
- **Collapse Menu** (`NavigationCollapse`), the last item of the bottom part.

There is no handle in the Settings menu (`collapsible={false}`), in a drawer, or in a controlled menu (`collapsed`) without `onCollapsedChange`.

Expanding or collapsing keeps the vertical layout: every icon, the logo mark and the avatar stay in the same place, and section label rows and divider rows have the same height. Expanding only adds the labels, counts, tags and chevrons to the right of the icons.

## Narrow Screens (Drawer)

In an `AppShell` narrower than `lg` (1024px: phones and tablets in portrait) the menu does not take a column of the page: it would leave too little room for dashboards and tables.

- The logo leaves the page. The `PageHeader` starts with the menu button (`NavigationMenuButton`) in its place.
- The button opens the menu as a drawer over the page from the left: `width20` (320px, never wider than the screen), full height, over a `backdrop` that covers the page. The logo shows again in the drawer's header, with a close button on the right.
- The drawer is always expanded: no rail, no handle and no Collapse Menu. The collapsed state is kept for when the page is wide again.
- A dashboard type's submenu covers the menu inside the drawer (there is no room beside it); "Back to Menu" returns to the menu.
- Opening a page closes the drawer. The close button, a tap on the backdrop and Escape close it too; focus goes to the close button when it opens and back to the menu button when it closes. Switching to the Settings menu (or back) keeps it open.
- The width is the `AppShell`'s own, not the window's, so a narrow preview frame shows the drawer too.

## Items

- Icons are 16px, regular style, `on-surface`. Labels are Body M, regular weight, Title Case.
- Selected (current page): `surface-accent` background. A dashboard type is selected while one of its dashboards is open.
- Hover and pressed: `ghost-hover` / `ghost-pressed`. Disabled: `on-surface-disabled`, no hover.
- `href` renders a link; otherwise the item is a button.
- `tag`: a small `secondary` `Badge` after the label ("Legacy").

## Dashboards Submenu

- A click on a dashboard type (`submenu` item) opens its `NavigationSubmenu` in the `Navigation` `submenu` slot: beside the menu, full height, `width20` (320px), over the page. No shadow: a 1px `line` vertical divider separates menu and submenu, and another closes the submenu's right edge. Long titles truncate. The item shows `expanded` (selected background, `aria-expanded`).
- A click on the same type, the close button or Escape closes it. A click on another type switches it. While a popup opened from the panel is open, Escape closes the popup first. The focus goes back to the menu item.
- No header. A top row, `height4` (64px) like the menu header, holds the actions on the left and a ghost `m` close button (`close-round`) on the right. Only the groups below it scroll.
- Actions: primary `IconButton` `add-round` ("Add Dashboard") and outline `Button` "Show All", size `m`.
- `title` ("<Type> Dashboards") is not shown; it names the panel for screen readers.
- Groups: icon and muted name, then dashboards. Standard dashboards use the `logo` icon (brand colors), custom dashboards `darhboard` (`on-surface-muted`). Choosing a dashboard opens it and closes the submenu.
- Favorite dashboards (a "Favorite" type) come in a later iteration.

## Inbox Submenu

- The Inbox item in the bottom part opens its notifications in the same panel, instead of a page. The item keeps its counter: the unread ones (`count`, `accent`).
- Action: outline `Button` "Mark All as Read", size `m`; disabled while nothing is unread.
- Groups without an icon: New (unread), then Earlier, each with the latest first. An empty group is left out; with no notifications at all the panel shows a small `Empty`.
- A notification is a `multiline` `Item`: the icon of its subject (`bell` for an alert), what happened, then the detail and its date (`MM/DD/YYYY`). An alert has its level at the right end.
- A click reads it and opens the page it is about. When it can be opened in several places, a "Review In" popup next to it lists them first (see the `AlertStation` page).

## Settings Menu

- Settings (in the bottom part) replaces the main menu with the Settings menu: header "Back to Menu", groups Mapping, User Management, Builders, Data, Features.
- The Settings menu has no bottom part (no `NavigationFooter`): its groups fill the menu down to the bottom. "Back to Menu" returns to the main menu and brings the bottom part back.
- The Settings menu is always expanded (`collapsible={false}`): no rail, no handle, no Collapse Menu. Opened from the collapsed rail it shows expanded; "Back to Menu" returns to the rail.

## Rules

- One `Navigation` per page, always on the left.
- Only regular icons; section titles, submenu group titles, menu items and buttons in Title Case ("Budgets & Forecasts", "Partner Portal", "Variance (Custom)").
- Logos come from the icon set: `logo-full` expanded, `logo` collapsed.
