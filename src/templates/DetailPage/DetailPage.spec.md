# DetailPage

Page template for one record: a budget in review, an asset, a fund. An `AppShell` whose page header has a back button, a board bar of `line` tabs under it, and the selected board below. Boards are like the sheets of the client's spreadsheet (the budget or report file), with more features: each board is a tab, and a board usually holds one big table widget that fills the page. Boards use the same widgets as dashboards. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- A page about one record, opened from a list (`ListPage`) or a link: budget review, asset details, a dashboard in review.
- Not for a list of records (`ListPage`) or a dashboard with no record behind it (`DashboardPage`).

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation` (as in `AppShell`). |
| `header` | A `PageHeader` with `onBack` (outline back button, back to the list it came from). Two text layers: the list in `on-surface-disabled` ("Internal · 2027"), then the record ("Willow Creek Apartments"), with an optional ghost arrow (`titleAction`) to switch to another record. Size `s` badges for the record: the version picker, then the status switcher, an interactive badge with a trailing `expand-down` (Draft `secondary`, Review `accent-muted`) that opens a dropdown `Container` of `multiline` `Item`s, each status with what it is for (Draft: "Edit raw data, mark rows as negative or positive, exclude and include general ledgers"; Review: "Review data using widgets, reply to existing threads and start new ones, export for the PMC"), the current one selected. Picking a status shows its page: Draft the raw data board, Review the review boards. Up to 3 size `m` actions: a Threads toggle button (`chat` icon, open thread count as `counter`, `pressed` while the threads panel is open; Review only), the main action (`primary`, "Publish"), More. |
| `boards` | A `TabsTrigger` per board, Title Case text labels ("Validator", "Versions Comparison"). They form the board bar: `line` tabs, flush under the page header. Leave out for a page with one board: no board bar. |
| `value`, `defaultValue`, `onBoardChange` | The selected board, as on `Tabs`. |
| `boardActions` | Ghost size `s` `IconButton`s right after the last tab: Board Settings (`setting-line`). They stay next to the tabs when the tabs scroll. |
| `boardInfo` | Information about the record at the right end of the board bar: an xs `Avatar` and Body S `on-surface-muted` text ("Review started Nov 4, 2026"). |
| `children` | A `DetailBoard` per tab (its `value` matches the tab's), or one `DetailBoard` without `boards`. |
| `DetailBoard` | One board. `layout="widget"` (default): one `Widget` that fills the board, usually a table widget (`Table` `framed={false}` in a `flush` `WidgetBody`) that scrolls inside the widget. `layout="dashboard"`: `DashboardRow`s of `KpiCard`s and `Widget`s on the dashboard grid (see `DashboardPage`); the board scrolls under the board bar. |
| `panel` | A side panel at the right of the page while it is open: an `inline` `ThreadPanel` (one thread) or an `inline` drawer `Container` (every thread). See `AppShell`. |
| `footer` | A `FloatingFooter` for the rows selected in the board's table (see Raw Data Board). While it shows, the page keeps `height5` free under the board so it never covers the last rows. |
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

## Raw Data Board

The Draft page: one board, no board bar, one table widget with every general ledger (GL) of the client's budget file, where the data is prepared before review.

| | Value |
| --- | --- |
| Widget header | Title "Raw Data" at the left. At the right, labeled `controls`: switches "T12 actuals" (adds the T12 actuals total, pinned at the right before Total) and "Financial categories" (groups the GLs by category), then Rows, a size `s` outline `Button` with the `filter-alt-2` trailing icon (a popup of checkbox items: Included, Excluded, Without values; at least one stays on; a dot while some are off), then the widget actions. No toolbar row, no version picker: the version is in the page header |
| Search | In the pinned first column's header cell (`control`, spanning both header rows) in place of a title: a size `m` `Input` with the `search` icon, "Search GL or value", matching the GL number, name or a value. While nothing matches, the table's `empty` shows "No Rows Found" under the header, so the search stays to be changed |
| Rows | A `Checkbox` per GL in the pinned first column ("40755.000 · RUBS water"). No select-all checkbox: the header cell holds the search. A marked row carries an xs `discovery-muted` badge, "Negative row" or "Positive row", and its values take that sign. Excluded rows are `excluded` (struck through, left out of totals). With "Financial categories" on, the categories are tree rows with a counter badge and a checkbox for their GLs |
| Columns | A column per month ("Jan 2027" … "Dec 2027"), "Budget" in the second header row, each after the first starting with a 1px `line` stroke; they scroll sideways. Then pinned at the right edge (`pinned="end"`): "T12 actuals" while that switch is on (the sum of the trailing 12 months of actuals, its header spanning both rows) and "Total" / "Budget", both medium weight. Widths: the GL column, T12 actuals and Total keep their content width (the GL column its dragged width once resized). A month is never narrower than its content; on a wide screen the months share all the spare width, so Dec meets the totals with no gap. Switching T12 actuals on adds its column before Total and never changes the GL column or Total: the months make room for it while they are wider than their content, otherwise the table scrolls. On a phone the totals scroll with the months |
| Values | As in the table board: accounting format, right aligned, tabular numbers; totals medium weight |
| Footer | While rows are selected: the count ("2 rows selected"), then Exclude Globally (Include Globally when every selected row is excluded), Negative Row, Positive Row and Reset (back to the imported data). An exception to the footer's usual 3 actions: on a wide page all four are buttons; when they don't fit on one line, the last ones move into More, like in every floating footer. Close clears the selection |
| No rows | The `Empty` "No Rows Found" under the table header (`empty`) when the search or the Rows filter leaves nothing; the header and its search stay |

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
