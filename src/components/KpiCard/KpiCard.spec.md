# KpiCard

One headline metric in a widget frame: its name, the current value and how it changed. Used in a row at the top of a dashboard.

> **Draft options.** Layouts A to D are shown on the Layout Options story. They are props of one component, so Anton can keep more than one.

## Anatomy

1. Label (`label`): metric name, `text-body-m`, `on-surface-muted`, sentence case ("Net operating income"). Optional `info` icon with a `Tooltip` after it.
2. Value (`value`): already formatted ("€17.6M", "94.6%"), `text-h2` (28/36, medium), `on-surface`. Optional `unit` after it in `text-body-m`, `on-surface-muted` ("years", "/ month").
3. Change (`delta`, optional): size `xs` status `Badge` with an arrow (`arrow-top-long`, `arrow-down-long`, `arrow-right-long` when flat). Color says whether the change is good news, not its direction: `success-muted` good, `danger-muted` bad, `secondary` flat. Then the comparison (`comparison`, "vs budget") in `text-body-s`, `on-surface-muted`.
4. Trend (`trend`, optional): sparkline of the last values, `h-height2`, 2px `chart-1` line over a 10% `chart-1` wash. No axis or values: it shows direction only.
5. Target (`target`, optional): meter, `accent` fill on an `accent-muted` track, fully rounded, then its label ("Target 95%") in `text-body-s`, `on-surface-muted`.

## Layouts

| Option | `layout` | Content |
| --- | --- | --- |
| A | `stacked` | Label, value, change |
| B | `stacked` + `trend` | A plus sparkline |
| C | `stacked` + `target` | A plus target meter |
| D | `inline` | Icon tile (`icon`, `height3`, `accent-muted`, 24px icon) left, label and value, change on the right |

| | |
| --- | --- |
| Frame | `Widget` (`variant` as in Widget) |
| Padding | `p-xxl` |
| Gap | `gap-l` (stacked), `gap-xl` (inline) |

## Rules

- Values come formatted, with compact numbers for money (€17.6M, €412K) and one decimal for percentages.
- Percentage point changes use "pp" ("+1.2 pp"); minus is the − sign.
- Set `good` for every non-flat delta: arrears or vacancy going up is bad, so it is red even though it rises.
- A KPI row holds 3 to 6 cards of the same layout.
