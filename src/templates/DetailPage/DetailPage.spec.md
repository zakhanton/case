# DetailPage

Page template for one record: a budget in review, an asset, a fund. An `AppShell` whose page header has a back button, a board bar of `line` tabs under it, and the selected board below. Boards are like the sheets of the client's spreadsheet (the budget or report file), with more features: each board is a tab, and a board usually holds one big table widget that fills the page. Boards use the same widgets as dashboards. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- A page about one record, opened from a list (`ListPage`) or a link: budget review, asset details, a dashboard in review.
- Not for a list of records (`ListPage`) or a dashboard with no record behind it (`DashboardPage`).

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation` (as in `AppShell`). |
| `header` | A `PageHeader` with `onBack` (outline back button, back to the list it came from). Two text layers: the list in `on-surface-disabled` ("Internal · 2027"), then the record ("Willow Creek Apartments"), with an optional ghost arrow (`titleAction`) to switch to another record. Size `s` badges for the record: the version picker, then the status switcher, an interactive badge with a trailing `expand-down` (Draft `secondary`, Review `accent-muted`) that opens a dropdown `Container` of `multiline` `Item`s, each status with what it is for (Draft: "Edit raw data, mark rows as negative or positive, exclude and include general ledgers"; Review: "Review data using widgets, reply to existing threads and start new ones, export for the PMC"), the current one selected. Draft is disabled for now (its raw data page is specified later). Up to 3 size `m` actions: a Threads toggle button (`chat` icon, open thread count as `counter`, `pressed` while the threads panel is open), the main action (`primary`, "Publish"), More. |
| `boards` | A `TabsTrigger` per board, Title Case text labels ("Validator", "Versions Comparison"). They form the board bar: `line` tabs, flush under the page header. Leave out for a page with one board: no board bar. |
| `value`, `defaultValue`, `onBoardChange` | The selected board, as on `Tabs`. |
| `boardActions` | Ghost size `s` `IconButton`s right after the last tab: Board Settings (`setting-line`). They stay next to the tabs when the tabs scroll. |
| `boardInfo` | Information about the record at the right end of the board bar: an xs `Avatar` and Body S `on-surface-muted` text ("Review started Nov 4, 2026"). |
| `children` | A `DetailBoard` per tab (its `value` matches the tab's), or one `DetailBoard` without `boards`. |
| `DetailBoard` | One board. `layout="widget"` (default): one `Widget` that fills the board, usually a table widget (`Table` `framed={false}` in a `flush` `WidgetBody`) that scrolls inside the widget. `layout="dashboard"`: `DashboardRow`s of `KpiCard`s and `Widget`s on the dashboard grid (see `DashboardPage`); the board scrolls under the board bar. |
| `panel` | A side panel at the right of the page while it is open: an `inline` `ThreadPanel` (one thread) or an `inline` drawer `Container` (every thread). See `AppShell`. |
| `loading` | The board is loading: the page header and board bar stay, the board area shows `skeleton` and gets `aria-busy`. |
| `skeleton` | Placeholder while `loading`. Default `DetailPageSkeleton`: a table widget (`Skeleton`s in a real `Widget` frame with an unframed `Table`) that fills the board. Pass `DashboardPageSkeleton` for a `dashboard` board. |

## Layout

| | Value |
| --- | --- |
| Shell | `AppShell`: menu, page header, content area clipped `xxl` left and right, `pb-xxl` |
| Board bar | Flush under the page header, `height3` (the `line` tabs' height), a 1px `line` under its whole width. Tabs from the left, board actions right after the last tab (`gap-s`), board information at the right end (`pl-xxl`) |
| Board bar to board | `gap-xxl` |
| Board (`widget`) | The widget fills the width and the height left under the board bar. The page never scrolls; the table scrolls inside the widget, header row stuck, first column pinned |
| Board (`dashboard`) | The dashboard grid (`gap-xxl`), scrolling under the board bar with scroll shades |
| Side panel | Full height, `xxl` from the top, right and bottom of the page, `width30` (480px). From `xl` (1280px page width) the page column narrows to make room, so no column of a wide table hides under it, and the panel has a 1px `line` stroke, no shadow; below `xl` it lies over the page, no backdrop, with `shadow-xl` and the stroke |

## Narrow Screens

The template measures its own content area, not the window (`cq-sm:`).

| Content area width | Board bar |
| --- | --- |
| From `sm` (640px) | One line: tabs, board actions, board information at the right end |
| Below `sm` | Tabs and board actions on the first line (the tabs scroll sideways, the actions stay next to them); the board information on its own line under the bar |

The page header stacks below `sm` (see the Header spec), the menu is a drawer below `lg` (see `AppShell`), a `dashboard` board drops to fewer columns (see `DashboardPage`), and tables keep every column and scroll sideways under their pinned first column. The side panel lies over the page below `xl` and fits the screen width on a phone.

## Table Board

The usual board: one table widget, like the client's sheet (example: Versions Comparison of an operational budget).

| | Value |
| --- | --- |
| Widget header | Toolbar row: title ("OPB Yearly Side by Side"), `info` and the actions: Columns (`table`, a popup of checkbox items for the columns; at least one stays on), Export (`download`), Full Screen (`full`), More; under them the period (a `dropdown` `PeriodPicker`, one month: "Actuals through"), so the title keeps its room on a phone |
| Rows | Tree rows in the pinned first column: groups (toggle, medium weight, the sum of their lines) and accounts ("41170.000 · Parking/garage income"). Top-level rows (Income, Operating expenses, Net operating income) have medium weight values too |
| Columns | Column groups in two header rows (`colSpan`/`rowSpan`): "Actuals" (2025, 2026), "Operational budget 2027" (V1 … V4). Each group after the first starts with a 1px `line` stroke |
| Values | Right aligned, tabular numbers, accounting format: `$1,911,947`, negatives in parentheses `($271,500)`, zero "–" |
| Threads | A line with a thread shows a size `s` `ghost` `Badge` after its name: `chat` and the comment count (`check-ring` once resolved). It opens the line's thread in the side panel and the row stays `selected` while it shows. Other lines show Start Thread (`chat-plus` `TableAction`) on hover |

## Threads

- Threads (header button): an `inline` drawer `Container` with a `PanelHeader` ("Threads", "5 open · 1 resolved", Filter Threads) and a `multiline` `ItemGroup`: one button `Item` per thread with the author's `Avatar`, the latest message, then "line · version · N comments · date" in the description, and an xs `success-muted` "Resolved" badge on resolved threads. An item opens its thread.
- A line's thread: an `inline` `ThreadPanel`, title "Thread" ("Resolved Thread" once resolved), the line and version as subtitle, Resolve Thread (`check-ring`) as its action, the messages, and a `MessageInput`. A line without comments shows the `Empty` "No Comments Yet".

## Rules

- Always a back button: a detail page is opened from somewhere. `backTitle` names where it goes back to.
- Boards are tabs, never pages of their own; their labels are Title Case. Board settings are icon buttons after the tabs, never a tab.
- One widget per board unless the board is a `dashboard`; a table board's widget fills the board so the page never scrolls.
- Record-wide actions (threads, publish) go in the page header; widget actions in the widget header.
- While loading, keep the header and board bar and show a skeleton shaped like the board.
- Only library components; no one-off markup. A cell or control the library can't show is added to the library first.
