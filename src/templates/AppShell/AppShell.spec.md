# AppShell

Page template of the portal: the main `Navigation` on the left, the `PageHeader` on top of the page, and the content area below it. Every portal page starts from it. A template, not a library component: it lives in `src/templates` and has its own Templates section.

## When to Use

- For every portal page (dashboards, budgets, inbox, reviews, settings). Put the page's components in the content area.
- Dashboards use `DashboardPage` (rows of KPI cards and widgets on a responsive grid), lists of records `ListPage`; both build on `AppShell`.
- Not inside a `Container`: modals and drawers have their own `PanelHeader`.

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation`. Full height, left. Its submenus open over the page. |
| `header` | A `PageHeader`: `height4` (64px), `px-xxl`. Never scrolls. |
| `children` | The content area. The only part that scrolls. |
| `loading` | Content is loading: the content area shows `skeleton` instead of `children` and gets `aria-busy`. Menu and page header stay. |
| `skeleton` | Placeholder while `loading`, shaped like the page (`Skeleton`, `SkeletonText` inside real frames). Default `AppShellSkeleton`: three KPI cards and two chart widgets. |

## Layout

| | Value |
| --- | --- |
| Shell | Full height and width of its parent, `bg-surface` |
| Page column | Everything right of the menu; grows when the menu collapses |
| Content area mask | Clips the content `xxl` (16px) from the left and right edges: the same token as the page header's `px-xxl`, so content lines up with the header title and the header's last action |
| Content top | Starts right under the page header (`height4`), no gap |
| Content bottom | `pb-xxl` after the last block, the same `xxl` |
| Scroll | Vertical, inside the mask; scroll shades (`height1-5`, `surface` to transparent) at the top and bottom while content is hidden there |

## Rules

- One `AppShell` per page, with one `Navigation` and one `PageHeader`.
- Content blocks fill the content area's width; space between them is `gap-xxl`.
- Wide content (tables) scrolls horizontally inside its own widget, never the content area.
- Only library components in the content area.
