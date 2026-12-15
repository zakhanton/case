# Widget

The frame of one dashboard widget: a rounded card with a header and one KPI, chart or table. Dashboards are a grid of widgets.

Three parts:

- **`Widget`**: the frame.
- **`WidgetHeader`**: title row and optional controls row.
- **`WidgetBody`**: the content area.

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
| Compact | `title`, `info`, `actions` | One row: title, info icon, actions |
| Toolbar row | Compact plus `toolbar` | A second row with the widget's own controls |

Structure, left to right:

1. Title (`title`): `text-h5`, `on-surface`, Title Case, one line (truncates).
2. Info (`info`, optional): `info` icon right after the title, `on-surface-muted`, `gap-s`. Hover or focus shows a `Tooltip` with what the metric means and how it is calculated.
3. Actions (`actions`, optional): `ghost` `IconButton`s, size `s`, `gap-s`, at the right side. Usual set: Filter (`filter`) or Columns (`table`, for tables), Download (`download`), Full Screen (`full`), More (`meatballs-menu`). No more than 3 visible plus More; the rest go in the More popup.
4. Toolbar (`toolbar`, optional): a second row under the title for the widget's own controls, such as a size `s` period `ButtonGroup` (Month, Quarter, Year). `gap-l`, `pb-xl`.

| | |
| --- | --- |
| Height (title row) | `h-height3` (48px) |
| Padding X | `px-xxl` |
| Stroke | None |

## Widget Body

Padding `px-xxl pb-xxl` (no top padding: the header row height is the space). Holds one `Chart`, `Table` or `EmptyState`.

`flush`: no padding, for a `Table` with `framed={false}`. The table runs edge to edge under the header, its header row is the `surface-muted` band, and its outer columns line up with the widget title (`xxl`). Tree rows show nested lines (groups, subtotals and their parts). In a financial table, each line that is a formula or a variable has an `info` cell action: hover shows its short description with "More Info", like `KpiCard`.

Wide tables (periods as column groups of Actual, Budget, Variance) scroll sideways inside the widget with the first column pinned. A table widget's header has a Columns action (`table` icon): a popup with checkbox items to show and hide column groups (periods) and values (Actual, Budget, Variance, Variance %); at least one of each stays on.

## Rules

- One subject per widget: one chart or one table. A KPI card is a widget of its own (`KpiCard`).
- Widget titles name the metric ("Net Operating Income"), not the chart type.
- The period and scope that apply to the whole dashboard go in the page's filter bar, not in each widget. A widget's toolbar only holds controls that change that widget alone.
