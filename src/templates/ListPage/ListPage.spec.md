# ListPage

Page template for lists of records: units, budgets, members, legal entities. An `AppShell` whose content area holds a toolbar (search, filters, actions) and one `Table` that fills the rest of the page. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- A page whose main content is one list of records the user searches, filters, sorts and opens.
- Not for dashboards (widgets in a grid: `AppShell`) or a table inside a widget (`Table` with `framed={false}`).

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation` (as in `AppShell`). |
| `header` | A `PageHeader`: title, size `s` badges for the whole list (current budget set, counts), up to 3 size `m` actions. |
| `search` | An `Input` with the `search` leading icon, `w-width15` (240px), sentence case placeholder ("Search by asset"). First in the toolbar. |
| `filters` | Right after the search: a "Filter" outline `Button` with the `filter` trailing icon, `SelectInput`s, badges of active filters. |
| `actions` | Size `m` buttons for the whole list at the right end of the toolbar (import status, connect, add). Up to 3. |
| `children` | One `Table`, with its `pagination`. |
| `footer` | A `FloatingFooter` for selected rows. While it shows (`count` above 0) the page keeps `height5` free under the table, so the footer never covers the last row or the pagination. |
| `empty` | An `Empty` (`outline`) shown in place of the table: no records yet, or no search results. The toolbar stays. |
| `loading` | Records are loading: the toolbar stays, the table area shows `skeleton` and gets `aria-busy`. |
| `skeleton` | Placeholder while `loading`. Default `ListPageSkeleton`: a real `Table` frame (empty header row) with `Skeleton` text in the rows. Set its `columns`, `rows`, `size` and `media` to match the real table. |

## Layout

| | Value |
| --- | --- |
| Shell | `AppShell`: menu, page header, content area clipped `xxl` left and right, `pb-xxl` |
| Toolbar | One row, `gap-l`: search, filters, then actions pushed to the right end |
| Toolbar to table | `gap-xl` |
| Table | Fills the width and the height left under the toolbar (`flex-1`); scrolls inside its own container, header row stuck. The page itself never scrolls, so the toolbar and page header stay in view. |
| Pagination | Under the table container (`Table` `pagination`) |
| Floating footer | Over the bottom of the content area, `xxl` from its edge, while rows are selected; `pb-height5` under the table meanwhile |

## Table Variants

Pick the table by the content of the rows (see the Table spec for every part).

| Variant | Example | Table |
| --- | --- | --- |
| Simple | Settings > Mapping > Units | Size `m` (32px rows), text only. A checkbox column first (`Checkbox`, header checkbox selects all, `indeterminate` while some are selected). Records grouped in tree rows: the group row (asset) has the toggle, the name and a `counter` `Badge` (xs) with its record count, and spans the other columns; its checkbox selects the group. Status values are xs `-muted` badges, empty values show "–". |
| Complex | Operational budgets | Size `xl` (64px rows). First column pinned, with `TableCellContent`: `TableImage` (64 × 48 photo; an asset without a photo shows the image's empty `surface-muted` frame), name, and a subtitle joining two values with " · " ("Legal entity · PMC"). Interactive values are size `s` `ghost-action` badges (version picker with `expand-down`, thread counts with `chat` and `bell`); status is an xs `-muted` badge followed by the assignee's xs `Avatar`. The row menu is an always visible `TableAction` (`meatballs-menu`) in the last column. |

## Rules

- One list per page; one `Table` in `children`.
- Search and filters change the rows of the table; actions act on the whole list. Actions for selected rows go in the `FloatingFooter`, actions for one row in its row menu.
- Column titles are sentence case (the CAPS style capitalizes them); button labels and tooltips are Title Case.
- While loading, show a skeleton shaped like the real table, never an empty table.
- Only library components; no one-off cell markup. A cell the `Table` parts can't show is added to `Table` first.
