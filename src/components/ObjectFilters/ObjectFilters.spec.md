# ObjectFilters

The "Filter" button of a dashboard's page header: opens the filters for the dashboard's objects in two groups, the saved filters and the quick filters, with a "More Filters" button for all the others. Built from library parts: `Button`, a `popup` `Container` with a `PopupHeader` and a `PopupFooter`, `Item`s and `Empty`.

## When to Use

- The Filter button of a dashboard's page header, to narrow the objects by saved or quick filters.
- Use `FilterBadge` instead to pick the objects themselves, and a Filter button in the toolbar for the rows of a list.

## Saved Filters

A saved filter selects objects (assets, funds, segments) and legal entities in one click. It has a name and any number of conditions:

| Conditions | What it selects | Example |
| --- | --- | --- |
| 1 or more | The assets that meet its conditions, with all of their legal entities. A condition uses a formula or a variable (occupancy, net operating income, rent arrears), as a limit or a rank | "Bottom 5 Occupancy", "NOI Top Performers" |
| None | A fixed set: the objects and legal entities that were selected when it was saved | "Texas Without Retail" |

## Quick Filters

The filters people use most often, each on one property or figure of the objects: State, City, Class, Occupancy, Unit Count, NOI. All the other filters are behind the "More Filters" button.

A quick filter applies nothing by itself: it leads to its values (specified later), so it has a chevron.

## Button

A size `m` `outline` `Button` with the trailing `filter-alt-2` icon, in the `PageHeader` `actions`.

| State | Text | Look |
| --- | --- | --- |
| No saved filter applied | "Filter" | Off |
| Saved filter applied | The filter's name, truncated at `width15` | On (`secondary`, as a pressed toggle button) |

## Popup

| | |
| --- | --- |
| Surface | `popup` `Container` size `m` (`width23`), `s` under the button, lined up with its end (`align="start"`: its start). It stays inside the app and never gets wider than the screen; on a short screen it ends `s` above the bottom edge and the list scrolls |
| Header | `PopupHeader` "Object Filters", without actions. It stays while the list scrolls |
| Footer | `PopupFooter` with one full-width `m` `primary` `Button`: "More Filters" (`onMoreFilters`; what it opens is specified later). It stays while the list scrolls |
| Groups | "Saved Filters", then "Quick Filters": an `ItemGroupLabel` over each, an `ItemSeparator` between them |
| Saved filters | `double` button `Item`s: the name, then the number of conditions: "1 condition", "3 conditions". Without conditions: "No conditions" and what it selects ("No conditions · 4 assets") |
| Applied filter | `selected` item |
| Nothing matches | A saved filter whose conditions no asset meets is disabled: "2 conditions · nothing matches" |
| No saved filters | An `Empty` size `s` in the group: "No Saved Filters Yet". The quick filters stay |
| Quick filters | `single` button `Item`s: the name and a trailing `expand-right` icon |

## Behavior

- A click on a saved filter applies it at once and closes the popup. Only one is applied at a time. A click on the applied one only closes the popup.
- The applied filter and the page's selection are always in sync: applying a saved filter sets the object and legal entity filters (`FilterBadge`) to what it stands for; any change made by hand in either of them resets the applied filter (`value` `null`) and keeps the new selection. The page does this (see DashboardPage).
- A click on a quick filter calls `onQuickFilter` with its id, "More Filters" calls `onMoreFilters`. The popup stays open.
- There is no action to create a filter here: a selection becomes a saved filter with "Save as Filter" in the objects dropdown (`FilterBadge`).
- A click outside or Escape closes the popup; Escape returns focus to the button. On open, focus goes to the applied filter, or to the first item.

## Props

`savedFilters` (`id`, `name`, `conditions`, `selection`, `disabled`), `quickFilters` (`id`, `name`), `value`, `onChange`, `onQuickFilter`, `onMoreFilters`, `align`, `defaultOpen` (previews), `className`.

## Rules

- Filter names use Title Case, as a saved filter's name becomes the button's text; people can name their own as they like. The second line is sentence case.
- Never show a saved filter as applied when the selection is no longer what it stands for.
- Use regular icons only: `filter-alt-2`, `expand-right`.
