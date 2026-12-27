# FilterBadge

A filter in the page header: a badge that shows what is selected and opens a dropdown of the options, for one or several of them. Dashboards filter by objects (assets, funds, segments) and legal entities with it. Built from library parts: `Badge`, a `dropdown` `Container` with a `PopupHeader`, `Item`s (with `Checkbox`es for several), `Switch`, `Input`, `Tabs`, `FavoriteButton`, `Tooltip` and `FloatingFooter`.

## When to Use

- The objects or legal entities a whole page shows, in the page header.
- Use `ObjectFilters` instead to narrow the objects by their properties, `PeriodPicker` for dates, and a `SelectInput` or a Filter button in the toolbar for the rows of one table.

## Badge

A size `s` `outline` `Badge` (interactive): leading icon, the selection, `expand-down`. In the `PageHeader` `badges` it sits `gap-xl` from its neighbors.

`badgeText` sets what the text says:

| `badgeText` | Selected | Badge text | Example |
| --- | --- | --- | --- |
| `name` (default), for objects | One option | Its name | Riverside Lofts |
| | Several of one kind | The count and the kind; every one of the kind: its `allLabel` | 3 assets, 2 funds, All funds |
| | Every option (with `allLabel`, without `kinds`) | `allLabel` | All assets |
| | Several | `countLabel(n)`, default the count and `label` in lower case | 3 objects |
| `count`, for legal entities | Any number, every option included | Selected of available | 2 of 2, 1 of 2 |
| | The only available option | Its name | Westbrook Apartments LP |

With `count` the icon says what is counted, and the accessible name spells it out ("Legal Entities: 2 of 2"). Badge text is sentence case (it is a badge). Icons: for objects the icon of the selected kind, or `3d-box` while several kinds are selected; `group-share` for legal entities.

## Kinds

`kinds` turns the filter into one over several kinds of options. Dashboards use it for objects:

| Kind | Icon (as its menu item) | Second line | At the right |
| --- | --- | --- | --- |
| Asset | `building` | Type and place: "Multifamily · Dallas, TX", "Premium, mixed use · Austin, TX" | Legal entity badge, favorite star |
| Fund | `bubble` | The states of its assets: "AZ, NC, TN, TX" | Asset badge, favorite star |
| Segment | `pie-chart` | The states of its assets | Asset badge and fund badge (each only when it includes some), favorite star |

- Tab bar (`Tabs` `default`) under the search: "All" as text, then icon-only tabs: Assets, Funds, Segments, and Favorites (`star`, with `onFavoritesChange`). The names of the icon tabs show on hover. Every opening starts on All.
- Order, in every tab: all favorites together at the top, then the rest; both by kind (assets, funds, segments) and alphabetically inside a kind. One list with no group headings or separators: the leading icon tells the kind. Adding or removing a favorite does not move the item while people look at the list; it moves the next time the dropdown or a tab opens.
- The search looks in the open tab, and its placeholder says so ("Search funds").
- Every item starts with its kind's icon (after the checkbox in `multiple`).
- Contents (`contents`): a `secondary` size `xs` `Badge` with an icon and the count for each type of thing the option includes, `gap-s` apart: legal entities (`group-share`), assets (`building`), funds (`bubble`). Its `Tooltip` lists the names, one per line. Other lists use the same badge, `ContentsBadge` (`icon`, `label`, `names`), at the right end of an item (the sources of a variable).
- Favorites: a `FavoriteButton` at the right end of every item. It only changes the favorite, it never selects the item. The Favorites tab lists only them; without any it shows an `Empty` "No Favorites Yet".
- Selected options can be of any kinds together. The page works out what they include.

## Selection

| `selection` | For | List |
| --- | --- | --- |
| `single` | One option at a time | A click anywhere on an item (`ItemTrigger`) picks it; the selected one is `surface-accent`. A click picks it and closes the dropdown. |
| `multiple` (default) | Any number of options (legal entities) | Items are labels with a `Checkbox`; checked items are `selected`. Changes wait for Apply (see Applying Changes); the dropdown stays open meanwhile. |
| `switchable` | Objects: one by default, several when needed | Starts in `single` (in `multiple` when more than one option is selected). A "Select multiple" `Switch` in the header changes the mode. Switching applies nothing: after turning it off, the applied options stay highlighted until one is picked. |

- At least one option stays selected: unchecking the last one does nothing.
- In `multiple`, with `allLabel` and more than 2 options, the list starts (with `kinds`: the list of every tab but All starts, with the kind's `allLabel` or "All favorites") with an "All" item (`allLabel`, a single-line item) and a separator. Its checkbox is checked while every option is selected and indeterminate while some are. Checking it selects every option of the list; unchecking it keeps only the first one, when nothing else is selected.

## Applying Changes

With several options (`multiple`, or `switchable` with "Select multiple" on) the user confirms a new selection before it reaches the page:

- Once the checked options differ from the applied ones, a `FloatingFooter` appears over the list: the number of checked options ("4 selected"), one `primary` button "Apply", and the close button ("Discard Changes"). Checking back to the applied selection hides it (see save actions for the exception).
- Until Apply, `onChange` isn't called and the badge keeps the applied selection.
- Apply calls `onChange` once with the whole new selection and closes the dropdown; focus returns to the badge.
- Save actions (objects) follow Apply: "Save as Filter" (`onSaveAsFilter`), to save the checked options as a saved filter (see `ObjectFilters`), and "Save as Segment" (`onSaveAsSegment`), to save them as a segment. They apply nothing and keep the dropdown open; the flows they start are specified later. The count is then the number alone ("4") and the dropdown is size `xl`, so every button fits; on a phone the last ones move into More.
- With save actions the footer always shows while 2 or more options are checked. When that selection is already applied, Apply and "Discard Changes" are disabled and the save actions stay available.
- "Discard Changes" brings the applied selection back and keeps the dropdown open.
- Closing the dropdown (click outside, Escape, the badge) or switching "Select multiple" drops unapplied changes.

A pick in `single` applies at once: there is nothing more to choose.

## Dropdown

| | |
| --- | --- |
| Surface | `dropdown` `Container` size `m` (`width23`), or `xl` (`width32`) with save actions, in both modes, `s` under the badge, lined up with its start (`align="end"`: its end) |
| Header | `PopupHeader`: `label` as the title (Title Case: "Objects", "Legal Entities"); the "Select multiple" `Switch` on the right for `switchable` |
| Search | With more than 8 options (or `search`): a size `s` `Input` with the `search` icon under the title, `px-l`, placeholder "Search legal entities". It stays while the list scrolls. It matches names, descriptions and group names. No match: "No matches" (Body M, `on-surface-muted`). The "All" item hides while searching. |
| Items | `single` items (name), or `double` items when options have a `description` ("Multifamily · Dallas, TX"). One variant for the whole list. |
| Footer | `FloatingFooter` in `multiple`: while there are unapplied changes; with save actions also while 2 or more options are checked |
| Groups | Without `kinds`: options with a `group` are listed under `ItemGroupLabel`s, an `ItemSeparator` between groups, but only when they come from more than one group: legal entities of several assets, by asset. With one asset the list has no heading. |

The dropdown opens in `document.body` (see `FloatingPopup` in `src/lib/floating.tsx`), so nothing clips it, and stays inside the app: where it would leave the `AppShell` at the badge's edge it lines up with the other edge, and on a screen narrower than the dropdown it takes the screen's width (`max-w-full`).

## Behavior

- A click on the badge opens and closes the dropdown. A click outside or Escape closes it; Escape returns focus to the badge.
- On open, focus goes to the search field, or to the first selected option.
- Options that depend on another filter (legal entities on objects) are passed in by the page; when that filter changes, the page updates `options` and `value` (see DashboardPage).
- With no options the badge is disabled.

## Props

`label`, `icon`, `options` (`id`, `label`, `description`, `group`, `kind`, `contents`), `kinds` (`value`, `label`, `icon`, `allLabel`), `favorites`, `onFavoritesChange`, `value` (selected ids), `onChange`, `onSaveAsFilter`, `onSaveAsSegment`, `selection`, `badgeText`, `allLabel`, `countLabel`, `search`, `align`, `defaultOpen` and `defaultDraft` (checked, not applied yet; previews), `disabled`, `className`.

## Rules

- Only in the `PageHeader` `badges`, after the favorite toggle, before the date badge (`PeriodPicker` `badge`).
- Option names and descriptions are sentence case (they are list items); the dropdown title is Title Case.
- Never leave a filter empty: a page always shows at least one object and one legal entity.
- Use regular icons only (a favorite's star is filled, see `FavoriteButton`): `building`, `bubble`, `pie-chart`, `3d-box`, `star`, `group-share`, `expand-down`, `search`.
