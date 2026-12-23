# QuickFilter

The "Filter" button of a dashboard's page header: opens the list of saved quick filters, one of which can be applied, and an action to create a new one. Built from library parts: `Button`, a `popup` `Container` with a `PopupHeader`, `Item`s and `Empty`.

## Quick Filters

A quick filter selects objects (assets, funds, segments) and legal entities in one click. It has a name and any number of conditions:

| Conditions | What it selects | Example |
| --- | --- | --- |
| 1 or more | The assets that meet its conditions, with all of their legal entities. A condition uses a formula or a variable (occupancy, net operating income, rent arrears), as a limit or a rank | "Bottom 5 Occupancy", "NOI Top Performers" |
| None | A fixed set: the objects and legal entities that were selected when it was saved | "Texas Without Retail" |

## Button

A size `m` `outline` `Button` with the trailing `filter-alt-2` icon, in the `PageHeader` `actions`.

| State | Text | Look |
| --- | --- | --- |
| No filter applied | "Filter" | Off |
| Filter applied | The filter's name, truncated at `width15` | On (`secondary`, as a pressed toggle button) |

## Popup

| | |
| --- | --- |
| Surface | `popup` `Container` size `m` (`width23`), `s` under the button, lined up with its end (`align="start"`: its start). It stays inside the app and never gets wider than the screen |
| Header | `PopupHeader` "Quick Filters" with one `s` `ghost` `Button` with the leading `add-round` icon: "New Filter" (`onCreate`; the flow it opens is specified later). It stays while the list scrolls |
| Items | `double` button `Item`s: the name, then the number of conditions: "1 condition", "3 conditions". Without conditions: "No conditions" and what it selects ("No conditions · 4 assets") |
| Applied filter | `selected` item |
| Nothing matches | A filter whose conditions no asset meets is disabled: "2 conditions · nothing matches" |
| No filters | An `Empty` size `s`: "No Quick Filters Yet" |

## Behavior

- A click on a filter applies it at once and closes the popup. Only one filter is applied at a time. A click on the applied one only closes the popup.
- The applied filter and the page's selection are always in sync: applying a filter sets the object and legal entity filters (`FilterBadge`) to what it stands for; any change made by hand in either of them resets the applied filter (`value` `null`) and keeps the new selection. The page does this (see DashboardPage).
- "New Filter" closes the popup and calls `onCreate`.
- A click outside or Escape closes the popup; Escape returns focus to the button. On open, focus goes to the applied filter, or to the first one.

## Props

`filters` (`id`, `name`, `conditions`, `selection`, `disabled`), `value`, `onChange`, `onCreate`, `align`, `defaultOpen` (previews), `className`.

## Rules

- Filter names are given by people; the ones we ship use Title Case, as they become the button's text. The second line is sentence case.
- Never show a filter as applied when the selection is no longer what it stands for.
- Use regular icons only: `filter-alt-2`, `add-round`.
