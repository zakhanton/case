# ListPage

Page template for lists of records: units, budgets, members, legal entities. An `AppShell` whose content area holds an optional `Alert`, a toolbar (search, filters, actions) and one `Table` that fills the rest of the page. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- A page whose main content is one list of records the user searches, filters, sorts and opens.
- Not for dashboards (widgets in a grid: `DashboardPage`) or a table inside a widget (`Table` with `framed={false}`).

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation` (as in `AppShell`). |
| `header` | A `PageHeader`: two text layers (the list in `on-surface-disabled`, then the current view: "Operational Budgets" + "Internal · 2027", "Mapping" + "Units"), an optional ghost arrow `IconButton` attached to the title (`titleAction`) that switches the view, then size `s` badges for the whole list (record count, published share), and at the right side up to 3 size `m` actions or a More icon button. |
| `alert` | An `Alert` about the whole list, above the toolbar, full width: something the user has to act on before the list is complete (budget files analyzed and waiting for their input, a failed sync). It stays while the records load. Its buttons may open popups listing the records they act on (see Analysis Alert). |
| `search` | An `Input` with the `search` leading icon, sentence case placeholder ("Search by asset"). First in the toolbar, which sizes it: `w-width15` (240px), full width when narrow. |
| `filters` | Right after the search: a "Filter" outline `Button` with the `filter-alt-2` (funnel) trailing icon, `SelectInput`s, badges of active filters. |
| `actions` | Actions for the whole list at the right end of the toolbar: size `m` buttons (up to 3), or a ghost `IconButton` with a hint next to it in Body S `on-surface-muted` (import: `upload`, "Import xlsx or xlsm files up to 25 MB each"). |
| `children` | One `Table`, with its `pagination`. |
| `footer` | A `FloatingFooter` for selected rows. While it shows (`count` above 0) the page keeps `height5` free under the table, so the footer never covers the last row or the pagination. |
| `empty` | An `Empty` (`outline`) shown in place of the table: no records yet, or no search results. The toolbar stays. |
| `loading` | Records are loading: the toolbar stays, the table area shows `skeleton` and gets `aria-busy`. |
| `skeleton` | Placeholder while `loading`. Default `ListPageSkeleton`: a real `Table` frame (empty header row) with `Skeleton` text in the rows. Set its `columns`, `rows`, `size` and `media` to match the real table. |

## Layout

| | Value |
| --- | --- |
| Shell | `AppShell`: menu, page header, content area clipped `xxl` left and right, `pb-xxl` |
| Alert to toolbar | `gap-xl` |
| Toolbar | One row, `gap-l`: search, filters, then actions pushed to the right end. Narrow (content area under `sm`, 640px): two lines, the search across the whole width, then filters with the actions at the right end (an action hint wraps) |
| Toolbar to table | `gap-xl` |
| Table | Fills the width and the height left under the toolbar (`flex-1`); scrolls inside its own container, header row stuck. The page itself never scrolls, so the toolbar and page header stay in view. |
| Pagination | Under the table container (`Table` `pagination`) |
| Floating footer | Over the bottom of the content area, `xxl` from its edge, while rows are selected; `pb-height5` under the table meanwhile. Always one line: actions that don't fit move into its More popup (see the Footer spec) |
| Narrow screens | The table keeps every column and scrolls sideways; its pinned first column starts at no more than half the table's width and can be resized by dragging its edge |

## Table Variants

Pick the table by the content of the rows (see the Table spec for every part).

| Variant | Example | Table |
| --- | --- | --- |
| Simple | Settings > Mapping > Units | Size `m` (32px rows), text only. A checkbox column first (`Checkbox`, header checkbox selects all, `indeterminate` while some are selected). Records grouped in tree rows: the group row (asset) has the toggle, the name in medium weight and a `counter` `Badge` (xs) with its record count, and spans the other columns; its checkbox selects the group. Status values are xs `-muted` badges, empty values show "–". |
| Complex | Operational budgets | Size `xl` (64px rows). First column pinned, with `TableCellContent`: `TableImage` (64 × 48 photo; an asset without a photo shows the image's empty `surface-muted` frame), name, and a subtitle joining two values with " · " ("Legal entity · PMC"). Interactive values are size `s` `ghost` badges, never `ghost-action` in a table (version picker with `expand-down`, thread and mention counts with `chat` and `e-mail` (the "@" icon)); status is a static xs badge followed by the assignee's xs `Avatar`: Draft `secondary`, Review `accent-muted`, Review overdue `danger-muted` with `time`, Published `success-muted`. The row menu is an always visible `TableAction` (`meatballs-menu`) in the last column. |

## Analysis Alert

Example: Operational budgets, after imported budget files were analyzed. A `warning` `Alert` (title "Budget files need your input") with two size `s` buttons, each with a `counter` of its budgets (an `xxs` badge, 16px, the counter size of small buttons) and the `expand-down` trailing icon:

| Button | Variant | Budgets |
| --- | --- | --- |
| Finalize Imports | `primary` | The analysis is done; the user checks the results before the new version is added |
| Check Failed Imports | `outline` | The file could not be imported; the user fixes it and uploads it again |

Each button opens a popup `Container` (size `l`, 480px, so names and dates fit) under it with one `double` `Item` per budget, newest analysis first. The item shows only the first column of the table and the time:

- `ItemMedia` `image`: the asset photo (`Image` with `placeholder="asset"` when there is none).
- Title: the asset name. Description: "Legal entity · PMC".
- A second `ItemContent` at the right: when the analysis finished, in the table's date format ("Dec 15, 2026 11:42 AM"), Body S `on-surface-muted`.

Picking a budget opens it. When the alert is narrower than `sm` (640px, a phone) the buttons stack, one per row; the popup still opens under its button and is never wider than the button row (`max-w-full`).

## Rules

- At most one alert, about the whole list. Alerts about one record belong in that record's page.

- One list per page; one `Table` in `children`.
- Search and filters change the rows of the table; actions act on the whole list. Actions for selected rows go in the `FloatingFooter`, actions for one row in its row menu.
- Column titles are sentence case (the CAPS style capitalizes them); button labels and tooltips are Title Case.
- While loading, show a skeleton shaped like the real table, never an empty table.
- Only library components; no one-off cell markup. A cell the `Table` parts can't show is added to `Table` first.
