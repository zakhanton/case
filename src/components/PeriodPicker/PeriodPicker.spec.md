# PeriodPicker

Sets the period a widget shows: one of its predefined periods, or a custom period picked in a calendar. Every widget whose data depends on time has one in its header, and a dashboard has a date picker in its page header that sets the date its widgets show data for (see Dashboard Date). Built from library parts: `Button` / `ButtonGroup`, `Badge`, a `dropdown` `Container`, `Item`s and a range `Calendar` (from `DatePicker`).

## When to Use

- The date or period a widget or dashboard shows data for.
- Use `DatePicker` instead for a date in a form.

## Value

`value` is a preset's `id` (`'quarter'`, `'ytd'`) or a custom range `{ start, end }` (both included). `onChange` gets the same. A preset can carry its own `range`: while that preset is selected, the calendar shows it, so people see which dates it covers.

## Selection

| `selection` | For | Custom value | Shown as |
| --- | --- | --- | --- |
| `range` (default) | Widgets over a period (NOI, opex, budget vs actual) | First and last day (month) | `01/2026 – 06/2026` |
| `single` | Snapshot widgets "as of" a date (rent by use type, lease expiry, arrears) | One day (month): `start` = `end` | `11/30/2026` |

`single` presets are dates: "Yesterday", "End of last month", "End of last quarter", "End of last year". Never "Today": its data may not be updated yet, so date pickers default to yesterday, the latest day with complete data, and `max` is yesterday. The button (badge) always shows the date itself, `MM/DD/YYYY` (`MM/YYYY` for months), also for a preset; the list shows the preset names. Its calendar picks one cell (as `DatePicker`), and the list item is "Custom date".

## Icons

A date and a period never share an icon, so a widget with both reads at a glance: `calendar` for a date (`selection="single"`), `line-up` for a period (`selection="range"`: the dropdown button and the Custom segment).

## Variants

| Variant | Where | Looks like |
| --- | --- | --- |
| `segmented` (default) | Toolbar row of a `WidgetHeader` (`toolbar`), first control | Size `s` `ButtonGroup`: one segment per preset ("Month", "Quarter", "Year"), then a Custom segment with the `line-up` icon (`calendar` for a date) |
| `dropdown` | Compact `WidgetHeader`, first item in `actions`, before the icon buttons; or the toolbar row of a narrow widget | One size `s` outline `Button`: `line-up` icon (`calendar` for a date), the period, `expand-down` |
| `badge` | `PageHeader` `badges` of a dashboard, after the filters: the dashboard date (`selection="single"`) | One size `s` `outline` `Badge`: `calendar` icon, the date, `expand-down`. Opens the same dropdown as `dropdown`. |
| `icon` | A widget date (`selection="single"`) while it shows the dashboard date: first in the `WidgetHeader` actions, or the top right corner of a `KpiCard` | One size `s` `ghost` `IconButton`, `calendar`; its tooltip is "Date: 12/14/2026". Opens the same dropdown as `dropdown`. Once the widget shows another date it is a `dropdown` button instead (`useWidgetDate` returns `changed`). |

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

## Dashboard Date

A dashboard's page header has a date badge (`variant="badge"`, `selection="single"`): one day, never a period. The dashboard shows data for that date.

- Presets: Yesterday (default; never Today, whose data may not be complete), End of last month, End of last quarter, End of last year, and a custom day in the calendar up to yesterday. The badge shows the date, `12/14/2026`.
- The page passes the day to `DashboardPage` `date` (`resolvePeriod(value, presets)?.end`); the template hands it to its widgets (`DashboardDateProvider`).
- Every widget has its own date picker (`selection="single"`) that shows the dashboard date (`useWidgetDate`, `periodFromDate`: the preset on the same day, otherwise a custom date). People can pick another date for one widget, to explore values on other dates; it keeps it until the dashboard date changes, then follows the new one. KPI cards have the same date picker (`KpiCard` `date`), never a period; their comparison periods are widget settings (specified later).
- While a widget shows the dashboard date, its date picker is a ghost calendar icon button (`variant="icon"`), first in the header actions, so the header stays quiet. Once it shows another date (`useWidgetDate`'s `changed`), it is a date button (`dropdown`) that shows the date, so people see the widget is off the dashboard date: in the toolbar row of a chart (`WidgetHeader` `date` and `dateChanged` move it there; the row appears for it), in place in a table widget's compact header actions and in a `KpiCard`'s top right corner. Picking the dashboard date again turns it back into the icon.
- Charts over a period (NOI, occupancy, operating expenses) also have their own period picker (`selection="range"`) after the date; the dashboard date doesn't change it.

## Behavior

- The popup opens in `document.body` (`FloatingPopup`, `src/lib/floating.tsx`), fixed `s` under the picker, so the widget frame (which clips its content) never cuts it off. Where it would leave the app (the `AppShell`, or the viewport) at the `align` edge, it lines up with the other edge instead; where the app is narrower than the popup, the popup takes its width (`max-w-full`) and the list narrows next to the calendar. It follows the picker when the page scrolls.
- The dropdown focuses its selected item when it opens.
- A click outside or Escape closes the dropdown without changes; Escape returns focus to the button.
- The segmented calendar takes focus when it opens (arrow keys move, Enter picks, as `Calendar`).

## Presets

Presets are set per widget (to be specified with the widget settings). Typical sets:

- Page header badge and widget dates: Yesterday, End of last month, End of last quarter, End of last year, with a custom day.

- Toolbar row: Month, Quarter, Year (the current ones), labels in Title Case (they are buttons).
- Dropdown: Month to date, Quarter to date, Year to date, Last 12 months, Last year, labels in sentence case (they are list items).

## Rules

- One period picker per widget, always the first control: start of the toolbar row, or first in the header actions. It does not count toward the 3 visible icon actions.
- One date badge per dashboard, the last of the page header badges, always `selection="single"`. Widget date pickers on a dashboard follow it (`useWidgetDate`).
- In a narrow widget (one grid column), put the dropdown in the toolbar row: in the title row it would leave the title too little room.
- Dates are US format (`MM/DD/YYYY`, `MM/YYYY`), as in `DatePicker`.
- Use regular icons only: `calendar` (date), `line-up` (period), `expand-down`.
