# ThresholdBuilder

The limits that trigger an alert: one row per threshold with a condition, a value and a level. "Below 93%, Warning" and "Below 90%, Critical" are two rows of the same alert.

## When to Use

- In the setup of an alert, for a formula or variable whose value is a number: currency, number, percentage or sq ft.
- Not for dates and text: they have no value above or below a limit.
- Not for filtering rows or objects: that is `ObjectFilters` or a list's Filter button.

## Row

| Part | Component | Options |
| --- | --- | --- |
| Condition | `SelectInput` "Condition" | Below, Above |
| Value | `Input` "Value" with the unit of the formula or variable in the box: `unitBefore` "$", `unitAfter` "%" or "sq ft" | A number; commas and a decimal point are fine |
| Level | `SelectInput` "Level" | Warning, Critical |
| Remove | Ghost `IconButton` `trash`, "Remove Threshold 2" | Disabled on the only row: an alert has at least one threshold |

Under the rows: a size `s` `outline` "Add Threshold" button with a leading `add-round` icon. A new row starts with a pair of condition and level that isn't there yet, on the side of the last row first. With all four pairs in use the button is disabled.

## Levels

| Level | Meaning | Badge | Line in a chart |
| --- | --- | --- | --- |
| Warning | Look at it soon | `warning-muted` | `reference` `tone="warning"` |
| Critical | Act on it | `danger-muted` | `reference` `tone="danger"` |

A value that crosses both limits is critical only. The limit itself is still fine: "below 93%" starts at 92.9%.

## Problems

`thresholdProblems(thresholds, format)` returns what is wrong, by row; pass it as `problems` and the caption shows under the row's value.

| Problem | Caption |
| --- | --- |
| No value, or not a number | "Enter a number" |
| Same condition and level twice | "Only one warning threshold can be below a value" |
| Critical is not further away than warning on the same side | "Enter a value below the warning, 93%" |

Show "Enter a number" once people try to save, not on a row they just added.

## Width

| Builder width | Layout |
| --- | --- |
| From `sm` (640px) | One line per row; condition, value and level share the width. Labels show over the first row only |
| Below `sm` | Two lines per row: condition and value, then level and remove. Every field has its label, a `line` divider splits the rows |

## Logic

`crossedThreshold(number, thresholds)` returns the threshold a value crosses (critical first), `crosses` checks one, `thresholdNumber` reads the typed value. Everything that shows an alert uses them, so the builder, the counts and the triggered alerts always agree.

## Rules

- Show the effect of the thresholds next to the builder: a chart with their lines (`Chart` `reference`) and how many objects are past them now.
- Levels are always named: a badge with the text, never a color alone.
- Units stay in the box, never in the label or the placeholder.
