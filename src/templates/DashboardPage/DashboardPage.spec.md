# DashboardPage

Page template for dashboards: an `AppShell` whose content area holds a grid of rows of `KpiCard`s and `Widget`s. Items in the same row have the same height; a row holds at most 3 items; the number of columns follows the width of the content area. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- Portfolio, asset and budget analysis dashboards: KPI cards, chart widgets and table widgets.
- Not for one list of records (`ListPage`).

## Parts

| Part | Use |
| --- | --- |
| `navigation`, `header` | As in `AppShell`: a `Navigation` and a `PageHeader`. |
| `children` | `DashboardRow`s, top to bottom. |
| `DashboardRow` | One row: up to 3 `KpiCard`s or `Widget`s. They share a line and stretch to the height of the tallest one. |
| `DashboardItem` | Wraps an item to set its `width`: `third`, `half`, `two-thirds` or `full`. Items without a `width` share what the others leave, evenly: 1 item full, 2 halves, 3 thirds, and next to a `two-thirds` item a third. |
| `DashboardGrid` | The rows' container (used by `DashboardPage`; on its own only outside a page, like the Breakpoints example). |
| `loading` | Data is loading: the content area shows `skeleton` and gets `aria-busy`. Menu and page header stay. |
| `skeleton` | Placeholder while `loading`. Default `DashboardPageSkeleton`: a row of three KPI cards and a two-thirds + one-third chart row, `Skeleton`s in real `Widget` frames. |

## Breakpoints

The grid measures its own width (the content area: screen minus menu minus `xxl` on each side), not the screen, with container breakpoints `cq-md:` and `cq-lg:` that use the same values as the `md` and `lg` breakpoint tokens. Collapsing the menu widens the content area, so it can add a column.

| Content area width | Columns | Column width (`gap-xxl`) |
| --- | --- | --- |
| Below `md` (768px) | 1 | Full width |
| `md` (768px) to `lg` (1024px) | 2 | 376 to 504px |
| From `lg` (1024px) | 3 | 331px and wider |

Below `lg` (1024px: phones, tablets in portrait) the menu is a drawer (see `AppShell`), so the content area gets the whole screen: a 768px tablet has 2 columns, a phone 1.

Typical screens: 1280px with the menu open gives a 928px content area (2 columns), with the menu collapsed about 1180px (3 columns); 1440px and wider give 3 columns either way. A column is never narrower than about 330px, the width a KPI card and a widget toolbar with a period picker need.

## Item Widths

| `width` | 3 columns | 2 columns | 1 column |
| --- | --- | --- | --- |
| `third` | 1/3 | 1 column, or full when unpaired | Full |
| `half` | 1/2 | 1 column | Full |
| `two-thirds` | 2/3 | 1 column, next to its third | Full |
| `full` | Full | Full | Full |

Allowed rows: three thirds, two halves, two-thirds + third (either order), one full. On 2 columns the items of a row pair up in order, one column each; the item left without a partner (the third of three thirds) takes the full line, so a row never leaves a hole.

## Layout

| | Value |
| --- | --- |
| Shell | `AppShell`: content area clipped `xxl` left and right, `pb-xxl` |
| Between rows | `gap-xxl` |
| Between items | `gap-xxl`, both directions |
| Item height | Stretches to the tallest item in its line; the widget's content stays at the top |

## Rules

- At most 3 items per row; widths add up to one row at most. A 4th KPI goes in the next row.
- Items wrap inside their row, never into the next one, so a KPI card never stretches to a chart's height.
- Put items of the same kind and similar height in a row: KPI cards together, charts together (same chart size), so stretching adds little empty space.
- Tables with many columns get `width="full"` and scroll horizontally inside their widget.
- While loading, show a skeleton shaped like the dashboard's rows.
- Only library components in the rows.
