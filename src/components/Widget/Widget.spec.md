# Widget

The frame of one dashboard widget: a rounded card with a header and one KPI, chart or table. Dashboards are a grid of widgets.

Three parts:

- **`Widget`**: the frame.
- **`WidgetHeader`**: title row and optional controls row.
- **`WidgetBody`**: the content area.

## When to Use

- Every KPI, chart and table on a dashboard, and the table board of a `DetailPage`.
- Not around the main table of a `ListPage`, and never a widget inside a widget.

## Frame

| | |
| --- | --- |
| Background | `surface` |
| Border | 1px `line` |
| Radius | `rounded-xl` (12px) |
| Page background | `surface` |

Widgets in a dashboard grid are `gap-xxl` apart. Content never draws outside the frame.

## Widget Header

Two layouts. Which one a widget uses comes from its widget settings (specified later); both can be on one dashboard.

| Layout | Props | Content |
| --- | --- | --- |
| Compact | `title`, `info`, `controls`, `actions` | One row: title, info icon, labeled controls, actions |
| Toolbar row | Compact plus `toolbar` | A second row with the widget's own controls |

Structure, left to right:

1. Title (`title`): `text-h5`, `on-surface`, Title Case, one line (truncates).
2. Info (`info`, optional): `info` icon right after the title, `on-surface-muted`, `gap-s`. Hover or focus shows a `Tooltip` with what the metric means and how it is calculated.
3. Controls (`controls`, optional): labeled controls between the title and the actions, `gap-xl`: `Switch`es that change what the widget shows (sentence case labels: "T12 actuals", "Financial categories") and size `s` outline `Button`s with a trailing icon ("Rows" with `filter-alt-2`, a filter popup). When the header is narrower than `sm` (640px: phones, narrow widgets) they move to a line of their own under the title row (`pb-xl`, wrapping), so the title keeps its room.
4. Actions (`actions`, optional), at the right side, `gap-s`: first the date while it shows the dashboard date (a ghost calendar icon button, see Date and Period), then the period in a compact header (`dropdown` `PeriodPicker`), then `ghost` `IconButton`s, size `s`. Usual set: Filter (`filter-alt-2`, a funnel) or Columns (`table`, for tables), Download (`download`), Full Screen (`full`), More (`meatballs-menu`). No more than 3 visible icon buttons plus More; the rest go in the More popup.
5. Toolbar (`toolbar`, optional): a second row under the title for the widget's own controls: the date button once the widget shows its own date, then the period of a chart over a period (a `segmented` `PeriodPicker`: Month, Quarter, Year, Custom). `gap-l`, `pb-xl`.

### Date and Period

Every widget has its own date: a `PeriodPicker` with `selection="single"` (yesterday by default, shown as `MM/DD/YYYY`; "End of last month"…, or a custom day; never today, whose data may not be complete). It shows values as of that day, so people can explore formula and variable values on different dates in one dashboard or widget. On a dashboard it starts on the dashboard date and follows it (`useWidgetDate`); a date picked for one widget lasts until the dashboard date changes.

How it looks depends on whether the widget shows the dashboard date (`useWidgetDate` returns `changed`):

| | Same as the dashboard | Another date (`changed`) |
| --- | --- | --- |
| Chart widget (`WidgetHeader` `date`, `dateChanged`) | Ghost `IconButton` `calendar` (`variant="icon"`, `align="end"`), first in the actions; the date is in its tooltip | Date button (`variant="dropdown"`, `align="start"`), first in the toolbar row; the row appears for it if the widget has none |
| Table widget (compact header) | Ghost calendar icon, first in the actions | Date button in its place, first in the actions (`align="end"`) |
| `KpiCard` (`date`) | Ghost calendar icon, top right corner | Date button in its place, top right corner |

So a widget whose date was changed stands out, and picking the dashboard date again turns the button back into the icon.

A chart over a period (NOI, occupancy, GRI/EGI, operating expenses) also has a period picker, right after its date: predefined periods plus a custom period. Its icon is `line-up`, never the calendar, so it doesn't look like the date. Snapshot charts, table widgets and KPI cards have the date only (the period settings of table columns and KPI comparisons are widget settings, specified later). Where the period picker goes:

- Wide widget, toolbar row: `segmented` at the start of the row (Month, Quarter, Year, Custom).
- Wide widget, compact header: `dropdown`, first in the actions, `align="end"`.
- Narrow widget (one grid column): `dropdown` at the start of the toolbar row, so the title keeps its room.

Which presets a widget offers comes from its widget settings (specified later).

| | |
| --- | --- |
| Height (title row) | `h-height3` (48px) |
| Layer | None of its own. Popups opened from the header (Columns, Rows, the period) carry `z-20`, so they lie over the body, a table's sticky header row (`z-10`) and the widgets after it |
| Padding X | `px-xxl` |
| Stroke | None |

## Widget Body

Padding `px-xxl pb-xxl` (no top padding: the header row height is the space). Holds one `Chart`, `Table` or `EmptyState`.

`flush`: no padding, for a `Table` with `framed={false}`. The table runs edge to edge under the header, its header row is the `surface-muted` band, and its outer columns line up with the widget title (`xxl`). Tree rows show nested lines (groups, subtotals and their parts). In a financial table, each line that is a formula or a variable has an `info` cell action: hover shows its short description with "More Info", like `KpiCard`.

Wide tables (periods as column groups of Actual, Budget, Variance) scroll sideways inside the widget with the first column pinned. A table widget's header has a Columns action (`table` icon): a popup with checkbox items to show and hide column groups (periods) and values (Actual, Budget, Variance, Variance %); at least one of each stays on.

## Loading

While new values load (another asset, legal entity or date), the frame, title, date and actions stay and the body shows skeletons: `loading` on its `Chart`, or a `Skeleton` around each value of its `Table` (row and column names stay). Set `aria-busy` on the `Widget`.

## Rules

- One subject per widget: one chart or one table. A KPI card is a widget of its own (`KpiCard`).
- Widget titles name the metric ("Net Operating Income"), not the chart type.
- Each widget has its own period, set in its header. Scope that applies to the whole dashboard (properties, use types) goes in the page's filter bar. A widget's toolbar only holds controls that change that widget alone.
