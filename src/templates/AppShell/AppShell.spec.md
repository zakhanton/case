# AppShell

Page template of the portal: the main `Navigation` on the left, the `PageHeader` on top of the page, and the content area below it. Every portal page starts from it. A template, not a library component: it lives in `src/templates` and has its own Templates section.

## When to Use

- For every portal page (dashboards, budgets, inbox, reviews, settings). Put the page's components in the content area.
- Dashboards use `DashboardPage` (rows of KPI cards and widgets on a responsive grid), lists of records `ListPage`, one record (budget review) `DetailPage`; all build on `AppShell`.
- Not inside a `Container`: modals and drawers have their own `PanelHeader`.

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation`. Full height, left. Its submenus open over the page. |
| `header` | A `PageHeader`: `height4` (64px), `px-xxl`. Never scrolls. |
| `children` | The content area. The only part that scrolls. |
| `loading` | Content is loading: the content area shows `skeleton` instead of `children` and gets `aria-busy`. Menu and page header stay. |
| `skeleton` | Placeholder while `loading`, shaped like the page (`Skeleton`, `SkeletonText` inside real frames). Default `AppShellSkeleton`: three KPI cards and two chart widgets. |
| `panel` | A side panel while it is open: an `inline` `ThreadPanel`, or another `inline` drawer `Container` (a list of threads). Leave out while closed. |

## Layout

| | Value |
| --- | --- |
| Shell | Full height and width of its parent, `bg-surface` |
| Page column | Everything right of the menu; grows when the menu collapses |
| Content area mask | Clips the content `xxl` (16px) from the left and right edges: the same token as the page header's `px-xxl`, so content lines up with the header title and the header's last action |
| Content top | Starts right under the page header (`height4`), no gap |
| Content bottom | `pb-xxl` after the last block, the same `xxl` |
| Scroll | Vertical, inside the mask; scroll shades (`height1-5`, `surface` to transparent) at the top and bottom while content is hidden there |
| Side panel | At the right, full height, `xxl` from the shell's top, right and bottom edges; the panel's own width (`width30`, 480px, for a `ThreadPanel`). From `xl` (1280px shell width) the page column (header and content) narrows to make room, so nothing is covered, and the drawer has its 1px `line` stroke and no shadow; below `xl` the panel lies over the page (`z-20`), no backdrop, with `shadow-xl` and the stroke, never wider than the shell minus `xxl` on each side |

## Narrow Screens

The shell measures its own width (not the window's) against the breakpoint tokens:

| Shell width | Menu | Page header |
| --- | --- | --- |
| From `lg` (1024px) | A column on the left, expanded or collapsed (rail) | One line |
| Below `lg` (phones, tablets in portrait) | Out of the page: a drawer over it (`width20`, `z-40`) with a `backdrop`, opened by the menu button that the page header shows in place of the logo | One line while the header is at least `sm` (640px) wide; below it, two lines (see the Header spec) |

The content area keeps its `xxl` insets on every screen (16px suits a phone too). Content adapts by itself: the dashboard grid drops to 1 column under `md`, list toolbars stack under `sm`, tables scroll sideways under their pinned first column. `defaultMenuOpen` opens the drawer from the start (for previews).

## Rules

- One `AppShell` per page, with one `Navigation` and one `PageHeader`.
- Content blocks fill the content area's width; space between them is `gap-xxl`.
- Wide content (tables) scrolls horizontally inside its own widget, never the content area.
- Never hide content or actions on narrow screens: rearrange them (stack, wrap, full width) instead.
- Only library components in the content area.
