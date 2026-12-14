# Widget

The frame of one dashboard widget: a rounded card with a header (toolbar) and one KPI, chart or table. Dashboards are a grid of widgets.

> **Draft options.** The frame look (`variant`) is shown as options A to C, the header layouts as options A to D. Anton picks; the rest is removed.

Three parts:

- **`Widget`**: the frame.
- **`WidgetHeader`**: title row and optional controls row.
- **`WidgetBody`**: the content area.

## Frame

| Option | `variant` | Frame | Page background |
| --- | --- | --- | --- |
| A | `outline` (default) | `surface`, 1px `line` border | `surface` |
| B | `elevated` | `surface`, `shadow-sm`, no border | `surface-muted` |
| C | `filled` | `surface-muted`, no border or shadow | `surface` |

Radius `rounded-xl` (12px). Widgets in a dashboard grid are `gap-xxl` apart. Content never draws outside the frame.

## Widget Header

Structure, left to right:

1. Title (`title`): `text-h5`, `on-surface`, Title Case, one line (truncates).
2. Info (`info`, optional): `info` icon right after the title, `on-surface-muted`, `gap-s`. Hover or focus shows a `Tooltip` with what the metric means and how it is calculated.
3. Subtitle (`subtitle`, optional): under the title, `text-body-s`, `on-surface-muted`, sentence case. The scope and period: "All properties, Jan to Dec 2026".
4. Actions (`actions`, optional): `ghost` `IconButton`s, size `s`, `gap-s`, at the right side. Usual set: Filter (`filter`), Download (`download`), Full Screen (`full`), More (`meatballs-menu`). No more than 3 visible; the rest go in the More popup.
5. Toolbar (`toolbar`, optional): a second row under the title for the widget's own controls: a size `s` period `ButtonGroup` (Month, Quarter, Year), active filter `Badge`s. `gap-l`, `pb-xl`.

| | Title only | Title and subtitle |
| --- | --- | --- |
| Height (title row) | `h-height3` (48px) | `h-height4` (64px) |
| Padding X | `px-xxl` | `px-xxl` |

| Option | Header layout | Props |
| --- | --- | --- |
| A | Compact | `title`, `info`, `actions` |
| B | Subtitle and divider | `subtitle`, `divider` (1px `line` bottom stroke, `xxl` space under it) |
| C | Toolbar row | `toolbar` |
| D | Actions on hover | `actionsOnHover`: actions are hidden until the pointer is over the widget or focus is inside it |

## Widget Body

Padding `px-xxl pb-xxl` (no top padding: the header row height is the space). Holds one `Chart`, `Table` or `EmptyState`.

## Rules

- One subject per widget: one chart or one table. A KPI card is a widget of its own (`KpiCard`).
- Widget titles name the metric ("Net Operating Income"), not the chart type.
- The period and scope that apply to the whole dashboard go in the page's filter bar, not in each widget. A widget's toolbar only holds controls that change that widget alone.
