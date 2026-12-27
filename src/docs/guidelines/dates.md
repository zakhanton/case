# Dates

Dates are always in US order. Which of two formats depends on where the date is.

| Where | Format | Example |
| --- | --- | --- |
| Fields, pickers, filters, page headers and text | `MM/DD/YYYY`, a month `MM/YYYY` | 12/15/2026, 12/2026 |
| Table cells, and lists that show the same records as a table | `MMM DD, YYYY` | Dec 15, 2026 |
| Date with a time, in the same table cells and lists | `MMM DD, YYYY h:mm AM/PM` | Sep 22, 2026 1:18 PM |

- Always two digits for the day, so dates line up in a column: "Nov 07, 2026", not "Nov 7, 2026".
- Show the time only when it matters: a last update, an import, an analysis. No seconds.
- Keep a date on one line in a table (`whitespace-nowrap`). One column uses one format.
- Sort by the date itself, never by its text.
- Times in message threads have their own short format: see the Message spec.
- Charts and period columns name periods, not dates: "Nov", "Q1 2026".
