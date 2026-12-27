# Table

Shows records in rows and columns: assets, leases, tenants. Based on the shadcn/ui Table parts, with sRE tokens. It reuses `IconButton` (cell and header actions), `Badge` (interactive content), `Avatar` and `Pagination`.

## When to Use

- Records with several values that people compare, sort or look up by column.
- Use `Item`s instead for a short list with one or two lines per row, and a `Chart` when the pattern matters more than the values.

## Parts

| Part | Element | Use |
| --- | --- | --- |
| `Table` | `div` > container `div` > `table` | Root. Sets the row height (`size`) for every part. `pagination` goes under the container; `empty` shows under the header while there are no rows. |
| `TableHeader` | `thead` | Header rows. Sticky: stays at the top while the body scrolls. |
| `TableBody` | `tbody` | Data rows. |
| `TableRow` | `tr` | One row. `selected`, `interactive` (on by default with `onClick`), `excluded`. |
| `TableHead` | `th` | Column header: title, sort button (`sort`, `onSort`), up to 3 `actions`, `pinned` (`true` first column, `'end'` last columns), `colSpan` / `rowSpan` for column groups, or a `control` in place of the title. |
| `TableCell` | `td` | Data cell. `align`, `actions`, `actionsVisible`, `pinned`, tree props (`level`, `expanded`, `onExpandedChange`). |
| `TableRowTrigger` | `button` | Makes a clickable row reachable with the keyboard: wraps the name of the record in its first cell. |
| `TableCellContent` | `div` | Complex content: `media` + `title` + `subtitle`. |
| `TableImage` | `Image` | A photo in a cell, sized by the row height. Without a photo, the `Image` placeholder (`placeholder="asset"` for asset and unit photos). |
| `TableAction` | `IconButton` | xs `ghost` icon button, `on-surface-muted` icon, for header and cell actions. |

## Container

Looks like the other containers: `surface` background, 1px `line` stroke, `rounded-xl`. It has **no scroll shades, no shadow and no min or max size**: the root fills the width of its parent and, in a flex column (a page), the height left over (`flex-1`); the container scrolls inside it (both directions) with the header row stuck to the top. Set a min or max size only where it is specified, with `containerClassName` (e.g. `max-h-height40`).

`Pagination` (with `PaginationPerPage`) goes in the `pagination` prop: under the container, outside it, `gap-l`.

**In a widget** (`framed={false}`): the `Widget` is the frame, so the container has no stroke or radius. The table goes in a `flush` `WidgetBody` and runs edge to edge under the widget header; the first and last columns get `pl-xxl` / `pr-xxl` so their content lines up with the widget title.

## Sizes (row height)

Pick the size by the tallest content in the rows. The height is a minimum: a cell whose text wraps makes its row taller.

| Size | Row height | Cell padding | Header height | Use |
| --- | --- | --- | --- | --- |
| `s` | `height1-5` (24px) | `py-xs` | `height1-5` | Dense text-only tables. |
| `m` (default) | `height2` (32px) | `py-s` | `height2` | Text, badges, xs icon buttons, `xs`/`s` avatars, 24px images. |
| `l` | `height3` (48px) | `py-l` | `height2` | Title + subtitle; `m` avatar or 32px image. |
| `xl` | `height4` (64px) | `py-l` | `height2` | Title + subtitle with a 64 × 48px photo (assets, units). |

All cells use `px-xl`.

## Header cells

- Title: CAPS text style (`text-caps`, 12/16 medium, uppercase), `on-surface-muted`, one line. Write it in sentence case; the style capitalizes it.
- Background `surface-muted`, 1px `line` stroke under the row (inside its height).
- Actions follow the title, `gap-xs`, always visible: sort first (`onSort`), then filter, a column menu and so on, **3 at most** including sort. Each is a `TableAction` (xs ghost `IconButton`).
- Sort icon: `sort` while unsorted, `sort-up` ascending, `sort-down` descending (icon `on-surface` while sorted). `sort` sets `aria-sort`. Clicking cycles ascending → descending → unsorted.
- Sort by meaning, not by the text shown: numbers by value, dates by time, statuses in the order of their workflow (first step first), never alphabetically.
- Search in the header (`control`): a table that is searched by its first column (a widget's raw data, a long GL list) puts a size `m` search `Input` (`search` leading icon) in the first column's header cell, in place of the title, filling the cell. In a table with column groups it is the pinned header cell spanning both header rows. The input keeps its own text style (Body M, sentence case placeholder: "Search GL or value").

## No rows

While a search or filter leaves no rows, pass an `Empty` in `empty`: it shows under the header rows, centered in the visible width even when the columns scroll sideways. The header stays, so the search in it can be changed. A table with nothing to show yet (no records at all) is replaced by an `Empty` instead.

## Data cells

- Default data: Body M regular (`text-body-m`), `on-surface`. Text wraps; numbers align right (`align="right"`) with tabular figures.
- Rows are separated by a 1px `line` stroke, drawn inside the row so the row keeps its exact height; the last row has none.
- Dates: "Sep 22, 2026", with a time "Sep 22, 2026 1:18 PM" (see `src/docs/guidelines/dates.md`).
- Badges: interactive content (a lease, a document, a count that opens a list) is a size `s` `ghost` `Badge` with `onClick` (never `ghost-action` in a table). Every other badge in a table (status values: `-muted` status badges) is size `xs`.
- Actions: `TableAction`s at the end of the cell, `gap-xs`. Hidden until the cell is hovered or focused; `actionsVisible` shows them always, only where specified.
- Complex content (`TableCellContent`): media, then title (Body M, `on-surface`) over subtitle (Body S, `on-surface-muted`), `gap-l`. Media is a `TableImage`, an `Avatar` or an `Icon`.
- `TableImage`: cropped to fill, `rounded-sm`, `surface-muted` while loading. `s` 20px, `m` 24px, `l` 32px square, `xl` 64 × 48px.

## Pinned columns and column groups

Client tables are often wider than their container: the container scrolls sideways, and the first column stays.

- `pinned` on every cell of the first column (`TableHead` and `TableCell`): sticks to the left edge, above the cells that scroll under it, with a 1px `line` stroke on its right edge. The stroke lies over the first pixel of the scrolling columns, so a stroke there (at the left edge, or one scrolling under) is covered and the divider stays 1px. Its background is opaque (`surface`, `surface-accent` when selected; the row's hover and pressed backgrounds lie over it), so nothing shows through. Keep its text on one line (`whitespace-nowrap`).
- Resize: the user can drag the pinned column's edge to make it wider or narrower, on every screen size (mouse, touch, pen). The handle is in its header cell: a `line-strong` grip (`height1` tall, `xs` wide) on the stroke, in a 16px (`xxl`) wide hit area with the `col-resize` cursor; it turns `line-accent` on hover or focus, and while dragging the whole column stroke turns `line-accent`. Limits: `min-w-30` (120px) to `width30` (480px), and never more than three quarters of the table's visible width. From the keyboard (the handle is focusable, `role="separator"`): arrow keys by 16px, Home and End to the limits. A double click or Escape returns it to its content width. `resizable={false}` on the pinned `TableHead` hides the handle; `defaultPinnedWidth` and `onPinnedWidthChange` on `Table` restore and save a width.
- Content width: until resized, the pinned column takes its content's width, but never more than half the table's visible width, so on a narrow screen the scrolling columns stay in view. One-line text that does not fit ends in an ellipsis (`TableCellContent` lines); wrapping text wraps.
- Pinned last columns (`pinned="end"` on every cell of each): totals or summary columns ("Total", "T12 actuals", "Annual rent") that stay at the right edge while the columns between them and the first column scroll. Each has a 1px `line` stroke on its left edge (over the last pixel of the column before it, like the first column's), an opaque background as above, and its content width (no resize handle). Several stick side by side: each sits at the width of the pinned cells after it. They stick only while the table is at least `md` (768px) wide; on a narrower table (phones) they scroll with the other columns, so pinned columns never squeeze the scrolling ones out of view. With column groups a pinned header can span both header rows (`rowSpan={2}`).
- Spare width: pinned columns keep their own width (their content width, or the width the user dragged) on every screen. When the table is wider than its columns, the spare width goes to the scrolling columns between them, which share it by their content widths and are never narrower than their content. So there is no empty gap before the pinned last columns, a dragged width stays exactly as dragged, and adding or removing a pinned column (a T12 column) never changes another pinned column's width: the scrolling columns make room while they are wider than their content, otherwise the table scrolls.
- Column groups: a second header row. The group header (a period: "Q1 2026", "Full year 2026") spans its columns (`colSpan`), centered; the pinned header spans both rows (`rowSpan={2}`). Each group after the first starts with a 1px `line` stroke on its left edge, in both header rows and the body. The first group gets none: the pinned column's stroke already divides it, and two strokes side by side would read as one thick line.
- Numbers in wide tables stay on one line (`whitespace-nowrap`, tabular figures).

## Tree rows

Rows nest in the first column only. Pass `level` (0 = top) to the first cell of every row in a tree table:

- A row with children has `expanded` and `onExpandedChange`: an xs ghost toggle, `expand-right` collapsed, `expand-down` expanded (`aria-expanded`).
- A row with children shows its name in Body M **medium** (`font-medium`, set by the cell), so it stands out from the rows nested in it. Rows without children stay regular, and so do the other cells of the row.
- A row without children leaves a blank toggle-wide space, so its text lines up with its siblings.
- Each level indents the content by one toggle width (20px) plus `gap-l`.
- The table renders only the rows you pass: show children right after their parent while it is expanded.

## Clickable rows

A row with `onClick` (it opens a record, or selects it) also has one `TableRowTrigger`, around the record's name in the first cell. It is a button that looks like the text around it. Tab reaches it, Enter and Space click it, and the click goes on to the row, so `onClick` stays on the `TableRow` only. While it has keyboard focus, its whole cell has a 2px `line-accent` outline inside its edges. For rows that switch something On or Off, set `aria-pressed` on it.

Other controls in the row (badges, a row menu) stop their clicks (`stopPropagation`), so they don't open the row too.

## States

| State | Look |
| --- | --- |
| Row | transparent over `surface` |
| Hover / pressed (clickable row) | `ghost-hover` / `ghost-pressed` |
| Keyboard focus (clickable row) | 2px `line-accent` outline inside the first cell |
| Selected row | `surface-accent`, no hover |
| Excluded row (`excluded`) | Text `on-surface-disabled` with a line through, badge text included: the row doesn't count (left out of totals). Badges, checkboxes and buttons keep their colors, and the row stays selectable so it can be included again |
| Cell hover / focus | its hidden actions show |

## Rules

- Header titles and body text are sentence case; button tooltips (`label`) and badge actions follow the capitalization rules.
- One table uses one row height.
- Every row with `onClick` has a `TableRowTrigger`; a row that opens only with a mouse is a bug.
- No more than 3 header actions per column.
- Use regular icons only (`sort`, `sort-up`, `sort-down`, `filter-alt-2` (funnel), `meatballs-menu`, `copy`, `external`, `expand-right`, `expand-down`).
- Pagination always sits under the container, never inside it.
