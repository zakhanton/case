# KpiCard

One headline metric in a widget frame: its name, the current value and how it changed. Used in a row at the top of a dashboard.

## When to Use

- One number people check first, with its change over time.
- Use a `Chart` instead when the trend matters more than the value, and a `Table` for many numbers of the same kind.

## Anatomy

1. Label (`label`): metric name, `text-body-m`, `on-surface-muted`, sentence case ("Net operating income").
2. Info (`info`, required): `info` icon right after the label, `on-surface-muted`, `on-surface` on hover, `gap-s`. Every KPI has one, because every KPI is a formula or a variable.
   - Hover or focus: a `Tooltip` with the short description of the formula or variable, sentence case, and a size `s` `primary` "More Info" button (`expand-right`).
   - Click on the icon or on "More Info": `onMoreInfo` opens the full description (info drawer for formulas and variables, specified later).
3. Date (`date`, optional): the card's own date, a `PeriodPicker` with `selection="single"` and `align="end"`, in the top right corner, at the right of the label row (`justify-between`, `gap-l`; the label truncates first). On a dashboard it follows the dashboard date (`useWidgetDate`): while it shows that date it is a ghost calendar `IconButton` (`variant="icon"`, the date in its tooltip); once people pick another date it is a date button (`dropdown`, `MM/DD/YYYY`) in the same corner. Yesterday by default, never today. Date only, never a period or range: the comparison period is a widget setting (specified later).
4. Value (`value`): already formatted ("$17.6M", "94.6%"), `text-h2` (28/36, medium), `on-surface`. Optional `unit` after it in `text-body-m`, `on-surface-muted` ("years", "/ month").
   - Alert (`alert`, optional): the value crosses a threshold set up in the Alert Station. A size `xs` status `Badge` with the `bell` icon after the value names the level and the threshold ("Critical below 90%"), as the lines of a `Chart` do: `warning-muted` for a warning, `danger-muted` for a critical one. The card's stroke takes the level's color (`line-warning`, `line-danger`). The badge goes under the value where the card is too narrow for both.
5. Change (`delta`, optional): size `xs` status `Badge` with an arrow (`arrow-top-long`, `arrow-down-long`, `arrow-right-long` when flat). Color says whether the change is good news, not its direction: `success-muted` good, `danger-muted` bad, `secondary` flat. Then the comparison (`comparison`, "vs budget") in `text-body-s`, `on-surface-muted`.
6. Trend (`trend`, optional): sparkline of the last values, `h-height2`, 2px `chart-1` line over a 10% `chart-1` wash. No axis or values: it shows direction only.
7. Target (`target`, optional): meter, `accent` fill on an `accent-muted` track, fully rounded, then its label ("Target 95%") in `text-body-s`, `on-surface-muted`.

## Settings

One layout. Trend and target are settings of a card, and both can be on at once.

| Setting | Props | Content |
| --- | --- | --- |
| Classic | none | Label with info (and date), value, change |
| With trend | `trend` | Classic plus sparkline |
| With target | `target` | Classic plus target meter |
| With trend and target | `trend`, `target` | Classic plus sparkline, then meter |

| | |
| --- | --- |
| Frame | `Widget` (outline) |
| Padding | `p-xxl` |
| Gap | `gap-l` |

## Loading

`loading`: new values are on their way (another asset, legal entity or date). The label, info, date, comparison and target label stay; skeletons take the place of the value, the change, the sparkline and the meter, at the same heights, so the card doesn't move. The card gets `aria-busy`. Keep passing the previous values meanwhile: they decide which parts have a skeleton.

## Rules

- `alert` is only for a crossed threshold, never for a bad change: that is what the `delta` colors are for.
- Values come formatted, with compact numbers for money ($17.6M, $412K) and one decimal for percentages.
- Percentage point changes use "pp" ("+1.2 pp"); minus is the − sign.
- Set `good` for every non-flat delta: arrears or vacancy going up is bad, so it is red even though it rises.
- Info descriptions are one or two short sentences: what the formula or variable is, not its value.
- A KPI row holds 3 to 6 cards; cards in a row stretch to the tallest.
- On a dashboard every KPI card has its date (`date`), like every widget. It never has a period or range picker.
