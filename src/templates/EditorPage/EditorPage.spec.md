# EditorPage

Page template for a list whose records are edited right next to it: Settings > Formulas & Variables. An `AppShell` with the list on the left, under its search and Filter button, and the open record on the right as a column of cards. Both scroll on their own, so people go through the records without losing their place. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- Many small records people compare, look up and change one after another: formulas and variables, later widget configurations and report templates.
- Not for records people sort and compare by columns (`ListPage`), or a record that needs the whole page (`DetailPage`).

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation` (as in `AppShell`), in its Settings menu. |
| `header` | A `PageHeader` for the whole list: the Settings section in `on-surface-disabled` ("Builders"), then the page ("Formulas & Variables"). The button that adds a record is its `primary` action (New Formula). |
| `search` | An `Input` with the `search` leading icon ("Search by name or reference"). Over the list; takes the width the filters leave. It covers every tab, so it sits above them. Typing starts the list at the top. |
| `filters` | Right after the search: a "Filter" outline `Button` with the `filter-alt-2` (funnel) trailing icon. What it opens is not specified yet. |
| `tabs`, `tab`, `onTabChange` | The kinds of records, when the list holds more than one: a text `TabsTrigger` per kind (Formulas, Variables), and the selected one. They form a `default` tab bar at the top of the list's card, `p-l` from its edges; it stays while the list scrolls. Leave out for one kind. |
| `list` | One `ItemGroup` of `double` button `Item`s, with `tabs` those of the selected tab; while people search, the results of every tab (see Tabs and Search). The open record's item is `selected` with `aria-current="true"`. |
| `listEmpty` | An `Empty` size `s` in place of the list: no records, or no search results with a Clear Search button. The open record stays. |
| `listTitle` | Name of the list. On a narrow screen the back button leads to it. |
| `recordId` | Id of the open record. When it changes, the editor starts at the top and the list scrolls to the record's item. |
| `title`, `badges`, `actions` | The row over the cards, in line with the search: the record's name (Header 4, one line), size `s` static badges for its kind, up to 3 size `m` buttons at the right end. |
| `children` | What people edit or read first: a `Widget` per subject. The first is Settings, its fields in `EditorFields`. |
| `aside` | `Widget`s that inform about the record: Sources, Used In. Under `children`, or beside them on a wide page. |
| `footer` | A `FloatingFooter` with the unsaved changes (see Saving). Over the editor, not the list; `height5` stays free under the last card while it shows. |
| `open`, `onBack` | Narrow screens only: show the record instead of the list, and go back. |
| `loading` | `true`: skeletons for the list and the record. `"record"`: only for the record, after another one was picked. The page header and the toolbar stay. |

### Settings Fields

| Part | Use |
| --- | --- |
| `EditorFields` | The settings in a `WidgetBody`, `gap-xxl`. Two to a line while each keeps `width15` (240px), else one. |
| `EditorField` | One setting people can change: an `Input`, `SelectInput` or `TextArea` with its label. `full` takes the whole line. |
| `EditorValue` | One setting people can only read: the label (Body S medium, `on-surface-muted`) over the value as plain text (Body M), with an optional `description` under it. Never a disabled input: nothing turns it on. |

## Layout

| | Value |
| --- | --- |
| Shell | `AppShell`: menu, page header, content area clipped `xxl` left and right, `pb-xxl`. The page itself never scrolls |
| List | `width23` (368px), full height, in a `Widget` frame with `p-l`; `gap-xl` under its toolbar. The tab bar is inside the frame, over the items |
| List to editor | `gap-xxl` |
| Editor | The rest of the width. The name row is `height2`, like the toolbar, then `gap-xl`; cards are `gap-xxl` apart |
| `aside` | Under the other cards. From `lg` (1024px editor width, about a 1920px screen) beside them, `width23` wide |
| Scroll | The list and the editor each scroll under their own first row, with scroll shades |

## Narrow Screens

The template measures its own content area, not the window.

| Content area width | Page |
| --- | --- |
| From `md` (768px) | List and editor side by side |
| Below `md` | One at a time. The list takes the page; opening an item shows the record in its place, with the back button, the record's name and its badges in the page header. The list keeps its scroll position |

Fields go one to a line when two don't fit, and a card's header puts its switch under the title.

## Formulas & Variables

The list has a tab for each, Formulas and Variables, sorted by name: `ItemMedia` `icon` tile (`database-1` for a formula, `database` for a variable; never `percent`, which reads as the Percentage value type), the name, then the reference in `font-mono`. The search matches names and references.

| | Formula | Variable |
| --- | --- | --- |
| Badges | "Formula" | "Variable", "Predefined" with `lock` |
| Settings | Can be changed (`EditorField`) | Predefined, read only (`EditorValue`); the header's `info` says why, and that widgets use them |
| Name | `Input` | In the name row |
| Reference | `Input`: `namespace.key`, unique | `font-mono` text |
| Description | `TextArea`, `full` | Text, `full` |
| Default value type | `SelectInput`: Currency, Number, Percentage, Date, Sq ft, Text | Text |
| Tags | Badges with `close-round` (a click removes the tag), then Add Tag: a dropdown with a checkbox per tag | Static badges |
| sRE Library | `Switch` in the header of the Settings card | The same `Switch`, disabled |
| Period aggregation | No | Sum, Sum annualized, First, Last, Avg, Avg time weighted, Min, Max |
| Legal entity aggregation | No | Sum, Avg, Sole |
| Expression | Its own card with an `ExpressionEditor`; it suggests every other formula and every variable | No |
| Sources | No | A card with an `Item` per product the data comes from (Yardi, AppFolio, RealPage, Entrata, MRI Software, ResMan): the report it is read from and the number of assets |
| Used In | Yes | Yes |

Each aggregation has a `description` of what it does ("Adds up the values of all periods").

Sole is the legal entity aggregation of date variables (Acquisition date): dates of several legal entities are never combined, so it works only for an asset with one legal entity.

### Tabs and Search

- A tab changes only the list. The open record stays, so people can look up a variable while they write an expression. A tab opens at the top, or at the open record's item.
- The search looks in both tabs at once. The results are in two groups, Formulas and Variables, each an `ItemGroupLabel` with an `xxs` `counter` badge, an `ItemSeparator` between them. The selected tab's group is first; picking the other tab brings its group to the top. A group without results is left out.
- Clearing the search shows the selected tab's list again, or the tab of the record picked from the results.
- A record opened from elsewhere (Used In, New Formula) selects its tab.

### Used In

One card, a group per place, in this order: Formulas, Portfolio Dashboards, Object Dashboards, Financial Dashboards, Compare Dashboards, PDF Templates, Excel Templates.

- `ItemGroupLabel` with an `xxs` `counter` badge, then one `single` button `Item` per place with the icon that kind of page has in the menu. A formula opens in the same editor; a dashboard or template opens its own page.
- Places that don't use the record are left out. Nothing uses it: an `Empty` size `s` ("Not Used Yet").
- A group shows 5 names, then a ghost Show All button with the count.
- Two columns while the card is at least `sm` (640px) wide; a group is never split.

## Saving

- Fields and the expression are saved together. The `FloatingFooter` shows from the first change: the number of changed settings ("2 changes"), Save Changes, and Discard Changes as its close button.
- Unsaved changes stay with their record while people look at another one; its item in the list shows an "Unsaved" `warning-muted` `xs` badge.
- A problem shows at its field (no name, a reference that is taken or has no namespace) or in the expression editor. Save Changes is disabled until all are fixed.
- A `Switch` applies right away, as everywhere (see the Switch spec), so sRE Library is not part of the unsaved changes.
- A renamed reference is updated in every formula that uses it.
- New Formula opens the same editor, empty, without Used In. The footer says "Not saved", with Save Formula and Discard Formula. Empty fields show no errors until people type.

## Rules

- One list and one open record. A record is always open; on a wide page the editor is never empty.
- Cards keep one order: what people edit, then where the data comes from, then where it is used.
- Read-only settings are text, never disabled inputs.
- Card titles, names of groups and buttons are Title Case; labels, values and placeholders are sentence case. References are always `font-mono` outside inputs.
- While loading, show skeletons shaped like the list and the cards.
- Only library components; no one-off markup.
