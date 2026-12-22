# FilterBadge

A filter in the page header: a badge that shows what is selected and opens a dropdown of the options, for one or several of them. Dashboards filter by assets and legal entities with it. Built from library parts: `Badge`, a `dropdown` `Container` with a `PopupHeader`, `Item`s (with `Checkbox`es for several), `Switch` and `Input`.

## Badge

A size `s` `outline` `Badge` (interactive): leading icon, the selection, `expand-down`. In the `PageHeader` `badges` it sits `gap-xl` from its neighbors.

`badgeText` sets what the text says:

| `badgeText` | Selected | Badge text | Example |
| --- | --- | --- | --- |
| `name` (default), for assets | One option | Its name | Riverside Offices |
| | Every option (with `allLabel`, more than one option) | `allLabel` | All assets |
| | Several | `countLabel(n)`, default the count and `label` in lower case | 3 assets |
| `count`, for legal entities | Any number, every option included | Selected of available | 2 of 2, 1 of 2 |
| | The only available option | Its name | Westbrook Plaza GmbH & Co. KG |

With `count` the icon says what is counted, and the accessible name spells it out ("Legal Entities: 2 of 2"). Badge text is sentence case (it is a badge). Icons: `building` for assets (as the Assets menu item), `group-share` for legal entities.

## Selection

| `selection` | For | List |
| --- | --- | --- |
| `single` | One option at a time | Items are buttons; the selected one is `surface-accent`. A click picks it and closes the dropdown. |
| `multiple` (default) | Any number of options (legal entities) | Items are labels with a `Checkbox`; checked items are `selected`. Changes apply at once; the dropdown stays open. |
| `switchable` | Assets: one by default, several when needed | Starts in `single` (in `multiple` when more than one option is selected). A "Select multiple" `Switch` in the header changes the mode. Turning it off keeps the first selected option. |

- At least one option stays selected: unchecking the last one does nothing.
- In `multiple`, with `allLabel` and more than 2 options, the list starts with an "All" item (`allLabel`, a single-line item) and a separator. Its checkbox is checked while every option is selected and indeterminate while some are. Checking it selects every option; unchecking it keeps only the first one.

## Dropdown

| | |
| --- | --- |
| Surface | `dropdown` `Container` size `m` (`width23`), `s` under the badge, lined up with its start (`align="end"`: its end) |
| Header | `PopupHeader`: `label` as the title (Title Case: "Assets", "Legal Entities"); the "Select multiple" `Switch` on the right for `switchable` |
| Search | With more than 8 options (or `search`): a size `s` `Input` with the `search` icon under the title, `px-l`, placeholder "Search assets". It stays while the list scrolls. It matches names, descriptions and group names. No match: "No matches" (Body M, `on-surface-muted`). The "All" item hides while searching. |
| Items | `single` items (name), or `double` items when options have a `description` ("Office · Hamburg"). One variant for the whole list. |
| Groups | Options with a `group` are listed under `ItemGroupLabel`s, an `ItemSeparator` between groups, but only when they come from more than one group: legal entities of several assets, by asset. With one asset the list has no heading. |

The dropdown opens in `document.body` (see `FloatingPopup` in `src/lib/floating.tsx`), so nothing clips it, and stays inside the app: where it would leave the `AppShell` at the badge's edge it lines up with the other edge, and on a screen narrower than the dropdown it takes the screen's width (`max-w-full`).

## Behavior

- A click on the badge opens and closes the dropdown. A click outside or Escape closes it; Escape returns focus to the badge.
- On open, focus goes to the search field, or to the first selected option.
- Options that depend on another filter (legal entities on assets) are passed in by the page; when that filter changes, the page updates `options` and `value` (see DashboardPage).
- With no options the badge is disabled.

## Props

`label`, `icon`, `options` (`id`, `label`, `description`, `group`), `value` (selected ids), `onChange`, `selection`, `badgeText`, `allLabel`, `countLabel`, `search`, `align`, `defaultOpen` (previews), `disabled`, `className`.

## Rules

- Only in the `PageHeader` `badges`, after the favorite toggle, before the date badge (`PeriodPicker` `badge`).
- Option names and descriptions are sentence case (they are list items); the dropdown title is Title Case.
- Never leave a filter empty: a page always shows at least one asset and one legal entity.
- Use regular icons only: `building`, `group-share`, `expand-down`, `search`.
