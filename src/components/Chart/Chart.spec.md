# Chart

A chart drawn with amCharts 5 and themed from the design tokens. Goes in a `WidgetBody`.

> **Draft options.** The axis look (`look`) is shown as options A and B on the Look Options story. Anton picks one; the other is removed. The `chart-*` colors are proposed tokens: they are in `colors.additions.json` until they exist in Figma.

## When to Use

- A trend, a comparison or a share that is easier to see than to read.
- Use a `KpiCard` instead for one number, and a `Table` when people need exact values or more than a few series.

## Types

| `type` | Use for | Example |
| --- | --- | --- |
| `line` | Change over time | NOI by month, actual vs budget |
| `area` | One series over time | Occupancy by month, with a target line |
| `column` | Compare a few categories | Opex by category, budget vs actual |
| `stacked-column` | Parts of a total per category | Lease expiry by quarter and asset type |
| `bar` | Long category names, rankings | Rent per unit by property |
| `stacked-bar` | Parts of a total per long-named category | Arrears ageing by property |
| `donut` | Share of a whole, 2 to 6 slices | Rent by asset type |

One value axis only: never two y-scales. Two measures of a different scale are two charts.

## Looks

| Option | `look` | Value axis | Values |
| --- | --- | --- | --- |
| A | `grid` (default) | Labels and 1px `line` gridlines | On hover |
| B | `minimal` | Hidden, no gridlines | Printed on column caps, bar ends, stack tops and line ends; also on hover |

Both: category labels `text-body-s` `on-surface-muted`; column charts have a 1px `line-strong` baseline at zero.

## Colors

| Job | Tokens | Rule |
| --- | --- | --- |
| Categorical (which series) | `chart-1` … `chart-8` | Assigned in this fixed order, never cycled. A 9th series folds into "Other". |
| Sequential (ordered buckets: ageing, tiers) | `chart-sequential-1` … `chart-sequential-4` | Light to dark, one hue |
| Comparison (budget, target, prior period) | `chart-comparison` | Gray, dashed for lines |

`chart-1`…`chart-8` = blue-050, pumpkin-050, teal-060, yellow-100, pink-050, indigo-050, violet-030, green-080. Checked with a color-blindness validator: every neighbor pair stays apart under protanopia and deuteranopia, and all eight have at least 3:1 contrast on white. Text never takes a series color: labels and legend use text tokens, a colored swatch beside them carries identity. Status colors (`success`, `danger`, `warning`) are not series colors.

## Marks

| Mark | Spec |
| --- | --- |
| Line | 2px; end dot r4 with a 2px `surface` ring on the last point |
| Area | Series color at 10% under the line |
| Column, bar | At most `height1-5` (24px) thick; `rounded-sm` (4px) data end, square at the baseline; 2px `surface` gap between touching marks |
| Donut | 72% inner radius, 2px `surface` gap between slices; total (`text-h5`) and `totalLabel` in the middle |
| Reference line (`reference`) | 1.5px dashed (6 on, 4 off), `on-surface-muted`, labeled with its name and number in `on-surface-muted`. Several lines (a list) for the thresholds of an alert: `tone` `warning` or `danger` colors the line, never the label. The plot always keeps every line in view; when two are close, the lower one's label goes under its line. The label is at the right end of the line, or at the left one when a line or area runs closer to it at the right |

## Legend and Tooltip

- Legend (HTML, above the plot; below for donuts): shown for 2 or more series, hidden for one. Each item is a `size-2` round swatch (a dashed line for dashed series) and the name in `text-body-s`. Clicking an item hides or shows that series.
- Tooltip on hover: `primary` background, `on-primary` text, `rounded-lg`, like `Tooltip`. Line charts show one tooltip with every series for the hovered category; columns, bars and slices show their own value.

## Sizes

| `size` | Plot height |
| --- | --- |
| `s` | 192px (`h-48`) |
| `m` (default) | 256px (`h-64`) |
| `l` | 320px (`h-80`) |

The plot takes the full width of its widget.

## Loading

`loading`: new values are on their way. A `Skeleton` as high as the plot takes its place (a circle for `donut`), and each legend item's name turns into a skeleton of its width, so the widget keeps its size. Keep passing the previous data meanwhile. The figure gets `aria-busy`; the legend can't be clicked. Series hidden in the legend show again with the new values.

## Theming

Colors, font, text sizes, radius and spacing are read at runtime from the token classes (`text-chart-1`, `text-body-s`, `rounded-lg`, `p-l`, …), so a token change restyles every chart. Only the mark specs above (line widths, dash pattern, gaps) are fixed in code.

## Rules

- One value axis; two measures of a different scale are two charts.
- Series colors come from `chart-*` in their fixed order; status colors are not series colors.
- `tone` `warning` and `danger` reference lines are only for an alert's thresholds; a target, limit or average is `muted`.
- A donut has 2 to 6 slices; use `bar` for more.
- Always in a `WidgetBody`, with the title in the `WidgetHeader`.

## License

amCharts 5 free license (linkware): free for any use, including commercial, as long as the small amCharts logo stays on each chart. A commercial license removes it.
