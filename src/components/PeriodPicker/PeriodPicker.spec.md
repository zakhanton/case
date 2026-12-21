# PeriodPicker

Sets the period a widget shows: one of its predefined periods, or a custom period picked in a calendar. Every widget whose data depends on time has one in its header, and a dashboard has one in its page header that sets the period of all its widgets (see Dashboard Period). Built from library parts: `Button` / `ButtonGroup`, `Badge`, a `dropdown` `Container`, `Item`s and a range `Calendar` (from `DatePicker`).

## Value

`value` is a preset's `id` (`'quarter'`, `'ytd'`) or a custom range `{ start, end }` (both included). `onChange` gets the same. A preset can carry its own `range`: while that preset is selected, the calendar shows it, so people see which dates it covers.

## Selection

| `selection` | For | Custom value | Shown as |
| --- | --- | --- | --- |
| `range` (default) | Widgets over a period (NOI, opex, budget vs actual) | First and last day (month) | `01/2026 – 06/2026` |
| `single` | Snapshot widgets "as of" a date (rent by use type, lease expiry, arrears) | One day (month): `start` = `end` | `11/30/2026` |

`single` presets are dates: "Today", "End of last month", "End of last quarter", "End of last year". Its calendar picks one cell (as `DatePicker`), and the list item is "Custom date".

## Variants

| Variant | Where | Looks like |
| --- | --- | --- |
| `segmented` (default) | Toolbar row of a `WidgetHeader` (`toolbar`), first control | Size `s` `ButtonGroup`: one segment per preset ("Month", "Quarter", "Year"), then a Custom segment with the `calendar` icon |
| `dropdown` | Compact `WidgetHeader`, first item in `actions`, before the icon buttons; or the toolbar row of a narrow widget | One size `s` outline `Button`: `calendar` icon, the period, `expand-down` |
| `badge` | `PageHeader` `badges` of a dashboard, after the filters: the dashboard period | One size `s` `outline` `Badge`: `calendar` icon, the period, `expand-down`. Opens the same dropdown as `dropdown`. |

`align` sets the edge the popup lines up with: `start` (default) for a picker at the start of a toolbar row or in the page header badges, `end` for one in the header actions, so the popup opens inside the widget.

### Segmented

- The selected preset is the pressed segment (`secondary`).
- Custom opens a `dropdown` `Container` size `s` under the group, with the range calendar and the hint "Pick the first and last month" (`body-s`, `on-surface-muted`). Picking the second end applies the range and closes it.
- While the value is a range, the Custom segment is pressed and shows it: `01/2026 – 06/2026`.

### Dropdown and Badge

- The button (badge) shows the preset label ("Year to date") or the range (`10/01/2026 – 11/30/2026`).
- It opens a `dropdown` `Container` size `l` (`width30`) under it: the presets as single-line `Item`s on the left (selected = `surface-accent`), then "Custom period" ("Custom date" for `single`; selected while the value is custom; it moves focus to the calendar), and the calendar on the right after a 1px `line` stroke. Picking a preset, or the second end of a range, applies it and closes the dropdown.
- With `custom={false}` it is a list only, size `s` (`width15`).

## Custom periods

- `unit="month"` (default): the calendar is a year of months; the range is whole months, shown `MM/YYYY – MM/YYYY`. Financial data (NOI, budgets, opex) is monthly, so use months for it.
- `unit="day"`: a month of days, shown `MM/DD/YYYY – MM/DD/YYYY`. For daily data (occupancy, collections).
- First pick starts the range, the second ends it; hovering previews it. Ends are `primary`, the days between sit on a `surface-accent` band (see `DatePicker`, Calendar range).
- `max` is usually the last day with data, `min` the first; cells outside are disabled.

## Dashboard Period

The period badge in a dashboard's page header (`variant="badge"`) sets the period of every widget on it:

- The page passes the badge's dates to `DashboardPage` `period` (`resolvePeriod(value, presets)`); the template hands them to its widgets (`DashboardPeriodProvider`).
- Each widget picker keeps its own presets and unit and shows the dashboard period in them (`useWidgetPeriod`, `periodFromRange`): the preset that covers the same days (whole months for `unit="month"`), otherwise a custom period. Year to date is the Year segment of a toolbar row (January to the current month), Quarter to date its Quarter segment, Last year the Fiscal year 2025 preset; a snapshot (`selection="single"`) shows the last day of the period ("Today", "End of last year").
- People can still pick another period in any widget. That widget keeps it until the dashboard period changes; then every widget shows the new dashboard period again.

| | |
| --- | --- |
| Header badge presets | Month to date, Quarter to date, Year to date (default), Last 12 months, Last year, custom range of days |
| Widget pickers | Unchanged: their own presets, variant and unit |

## Behavior

- The popup opens in `document.body` (`FloatingPopup`, `src/lib/floating.tsx`), fixed `s` under the picker, so the widget frame (which clips its content) never cuts it off. Where it would leave the app (the `AppShell`, or the viewport) at the `align` edge, it lines up with the other edge instead; where the app is narrower than the popup, the popup takes its width (`max-w-full`) and the list narrows next to the calendar. It follows the picker when the page scrolls.
- The dropdown focuses its selected item when it opens.
- A click outside or Escape closes the dropdown without changes; Escape returns focus to the button.
- The segmented calendar takes focus when it opens (arrow keys move, Enter picks, as `Calendar`).

## Presets

Presets are set per widget (to be specified with the widget settings). Typical sets:

- Page header badge: the dropdown set below, with a custom range of days.

- Toolbar row: Month, Quarter, Year (the current ones), labels in Title Case (they are buttons).
- Dropdown: Month to date, Quarter to date, Year to date, Last 12 months, Last year, labels in sentence case (they are list items).

## Rules

- One period picker per widget, always the first control: start of the toolbar row, or first in the header actions. It does not count toward the 3 visible icon actions.
- One period badge per dashboard, the last of the page header badges. Widget pickers on a dashboard follow it (`useWidgetPeriod`).
- In a narrow widget (one grid column), put the dropdown in the toolbar row: in the title row it would leave the title too little room.
- Dates are US format (`MM/DD/YYYY`, `MM/YYYY`), as in `DatePicker`.
- Use regular icons only: `calendar`, `expand-down`.
