# DatePicker

A date field with a calendar dropdown. Based on [shadcn/ui Date Picker](https://ui.shadcn.com/docs/components/base/date-picker) (an input with a popover calendar), with sRE tokens. It is built from library parts: the `Input` field styles and `Label`, a `dropdown` `Container` for the calendar, ghost `IconButton`s, and Button colors for the cells. No date library is used.

## When to Use

- A date, week or month in a form.
- Use `PeriodPicker` instead for the date or period that widgets and dashboards show data for.

## Modes

| Mode | Picks | Calendar | Field shows | Typed as | `value` |
| --- | --- | --- | --- | --- | --- |
| `day` (default) | One day | Month of days | `12/15/2026` | `MM/DD/YYYY` | The day |
| `week` | A whole week | Month of days; a row is one week | `12/07/2026 – 12/13/2026` | Any day of the week (`MM/DD/YYYY`) | First day of the week |
| `month` | A month | Year of months, 3 × 4 | `12/2026` | `MM/YYYY` | First day of the month |

Weeks start on Monday (`weekStartsOn={1}`); set `weekStartsOn={0}` for Sunday.

## Typing

The field accepts dates only:

- Only digits can be typed; letters and other characters are dropped, and nothing beyond the format's length is kept.
- Separators are inserted automatically (`12152026` becomes `12/15/2026`); Backspace removes them.
- No time part, ever.
- A complete, real date in range is applied at once and the calendar jumps to it.
- On leaving the field: an empty field clears the value; an incomplete or impossible date (`02/30/2026`) shows "Enter a valid date"; a date outside `min`/`max` shows "Enter a date in the allowed range". The value stays as it was until a valid date is typed.
- In `week` mode the field shows the first day of the week while editing and the range when it loses focus.

One format only, the US one: `MM/DD/YYYY` for days and weeks, `MM/YYYY` for months. There is no format option. The placeholder is the format in lower case (`mm/dd/yyyy`, `mm/yyyy`).

## Anatomy

- **Field**: as `Input`: optional `Label` above, `line` stroke, `body-m` text with tabular figures, `px-l`. Trailing ghost `IconButton` size `xs` with the regular `calendar` icon opens the calendar.
- **Dropdown**: `Container` `dropdown` size `s` (`width15`), `mt-s` under the field, left aligned, body `p-l`.
- **Calendar header**: `height2` row: title (`h5`: "December 2026", or the year in `month` mode) and ghost `IconButton`s size `s` (`expand-left`, `expand-right`) for the previous and next month (year in `month` mode).
- **Weekdays**: two-letter names (`Mo Tu …`), `body-s`, `on-surface-muted`, `height1-5` tall.
- **Days**: `height2` square cells, `body-m` regular, `rounded-md`, 6 rows always (the dropdown never changes height). Days of the neighboring months are `on-surface-muted` and can be picked.
- **Months**: 3 columns × 4 rows, `height2` tall, short names (`Jan`).

## Sizes

The field has the `Input` sizes: `s` 24px, `m` 32px (default), `l` 48px. The calendar has one size.

## States

| Element | State | Look |
| --- | --- | --- |
| Field | Default / hover / focus / open | As `Input`: `line`, `line-strong`, `line-accent`; open keeps `line-accent` |
| Field | Error | `line-danger` stroke, caption in `on-surface-danger` |
| Field | Disabled | `surface-disabled`, `line-disabled`, calendar button disabled |
| Cell | Default / hover / pressed | `ghost`, `ghost-hover`, `ghost-pressed` |
| Cell | Selected | `primary` (`on-primary` text), `primary-hover`, `primary-pressed`. In `week` mode the whole row |
| Cell | Today | 1px `line` stroke (`line-inverse` inside a selected week) |
| Cell | Outside the month | `on-surface-muted` text |
| Cell | Disabled (outside `min`/`max`) | `ghost-disabled`, not clickable |
| Cell | Focus | 2px `line-accent` outline, as Button |

## Keyboard

- Field: type digits; Arrow Down opens the calendar.
- Calendar: arrows move the focus (`day`: by day and week; `week`: by week; `month`: by month and row), Page Up / Page Down change the month (year in `month` mode), Home / End go to the start or end of the week, Enter or Space picks, Escape closes and returns to the field.

## Calendar

`Calendar` is exported on its own (same `mode`, `value`, `onChange`, `weekStartsOn`, `min`, `max`), for a calendar shown inline, for example in a panel. Put it in a `Container` or give it its own padding.

### Range

`Calendar` also picks a range of days or months (`day` and `month` modes; `week` has no range). Pass `onRangeChange` (and the current `range`, `{ start, end }`, both included; months as their first day):

- The first pick starts the range; hovering or moving the focus previews it; the second pick ends it and calls `onRangeChange` with the earlier end first. Picking the same cell twice gives a one-day (one-month) range.
- The ends are selected (`primary`). The cells between sit on a `surface-accent` band (`on-surface-accent` text), which runs from the middle of each end cell, across the row. Hover and pressed on cells inside are `ghost-hover` / `ghost-pressed` over the band.
- In range selection the month grid has no gap between months, so the band is continuous.
- `PeriodPicker` uses it for custom periods.

## Rules

- Labels are Title Case ("Lease Start Date"); so are button labels, shown as tooltips ("Previous Month", "Choose Date").
- Dates are always US `MM/DD/YYYY` in the field. Dates elsewhere: `src/docs/guidelines/dates.md`.
- Use `week` and `month` for reporting periods instead of asking for a start and end date.
- Use regular icons only: `calendar`, `expand-left`, `expand-right`.
