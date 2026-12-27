# EditorPage

Page template for a list whose records are edited right next to it: Settings > Formulas & Variables. An `AppShell` with the list on the left, under its search and Filter button, and the open record on the right as a column of cards. Both scroll on their own, so people go through the records without losing their place. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- Many small records people compare, look up and change one after another: formulas and variables, later widget configurations and report templates.
- Not for records people sort and compare by columns (`ListPage`), or a record that needs the whole page (`DetailPage`).

## Parts

| Part | Use |
| --- | --- |
| `navigation` | The main menu: a `Navigation` (as in `AppShell`), in its Settings menu. |
| `header` | A `PageHeader` for the whole list: the Settings section in `on-surface-disabled` ("Builders"), then the page ("Formulas & Variables"). No actions: the button that adds a record is over the list. |
| `search` | An `Input` with the `search` leading icon ("Search by name or reference"). Over the list; takes the width the buttons leave. |
| `filters` | Right after the search: a "Filter" outline `IconButton` with `filter-alt-2` (funnel), no label so the search keeps its room. What it opens is not specified yet. |
| `add` | After the filters, over the list: the `primary` `IconButton` that adds a record (`add-round`, its label and tooltip "New Formula"). |
| `pinned` | Over the cards, in line with the list's toolbar: `line` `Tabs` with `deselectable`, a tab per pinned record, in the order they were pinned (see Pinned). |
| `list` | One `ItemGroup` of `double` `Item`s with an `ItemTrigger`, so the pin can sit in the item. The open record's item is `selected`, its trigger has `aria-current="true"`. |
| `listEmpty` | An `Empty` size `s` in place of the list: no records, or no search results with a Clear Search button. The open record stays. |
| `listTitle` | Name of the list. On a narrow screen it is the page title next to the back button. |
| `recordId` | Id of the open record, `''` while none is. When it changes, the editor starts at the top and the list scrolls to the record's item. |
| `children` | What people edit or read first: a `Widget` per subject. The first has the record's name as its title, never "Settings", its kind as size `s` static badges in the header, and its fields in `EditorFields`. |
| `recordEmpty` | An `Empty` in place of the cards while no record is open ("Nothing Selected"). |
| `aside` | `Widget`s that inform about the record: Sources, Used In. Under `children`, or beside them on a wide page. |
| `footer` | A `FloatingFooter` with the unsaved changes (see Saving). Over the editor, not the list; `height5` stays free under the last card while it shows. |
| `open`, `onBack` | Narrow screens only: show the record instead of the list, and go back. |
| `loading` | `true`: skeletons for the list and the record. `"record"`: only for the record, after another one was picked. The page header and the toolbar stay. |

### Settings Fields

| Part | Use |
| --- | --- |
| `EditorFields` | The settings in a `WidgetBody`, `gap-xxl`. Two to a line while each keeps `width15` (240px), else one. |
| `EditorField` | One setting people can change: an `Input`, `SelectInput` or `TextArea` with its label. `full` takes the whole line. |
| `EditorValue` | One setting people can only read: the label (Body S medium, `on-surface-muted`) over the value as plain text (Body M). No explanation under it. Never a disabled input: nothing turns it on. |

## Layout

| | Value |
| --- | --- |
| Shell | `AppShell`: menu, page header, content area clipped `xxl` left and right, `pb-xxl`. The page itself never scrolls |
| List | `width23` (368px), full height, in a `Widget` frame with `p-l`; `gap-xl` under its toolbar |
| List to editor | `gap-xxl` |
| Editor | The rest of the width. The pinned row is `height3`; the list's toolbar takes the same height, so the list and the cards start on one line. Then `gap-xl`; cards are `gap-xxl` apart |
| `aside` | Under the other cards. From `lg` (1024px editor width, about a 1920px screen) beside them, `width23` wide |
| Scroll | The list and the editor each scroll under their own first row, with scroll shades |

## Pinned

- Hovering an item shows its pin; a click pins the record and does not open it. The pin of a pinned item always shows, with the `pined-fill` icon; a click unpins it.
- Each pinned record is a tab over the cards: its kind's icon, its name, then a close button (`close-round`, the tab's `trailing` button). Close unpins the record and removes its tab; if it was the open one, nothing is open after. Unpinning in the list also removes the tab, but keeps the record open. A click on the tab opens it. The open record's tab is selected; none is while the open record isn't pinned.
- A click on the selected tab unselects it: nothing is open, its item in the list is not selected either, and the editor shows `recordEmpty`. Unsaved changes stay with the record.
- When the tabs don't fit, the bar scrolls inside itself. Nothing pinned: their row stays empty, with no hint, so the cards stay in place; on a narrow screen there is no row.

## Narrow Screens

The template measures its own content area, not the window.

| Content area width | Page |
| --- | --- |
| From `md` (768px) | List and editor side by side |
| Below `md` | One at a time. The list takes the page; opening an item shows the record in its place, with the back button and the name of the list in the page header. The pinned tabs are between the toolbar and the list. Back closes the record, so no item or tab is selected. The list keeps its scroll position |

Fields go one to a line when two don't fit, and a card's header puts its badges under the title.

## Formulas & Variables

The list holds both, sorted by name. Its items look like the objects in a `FilterBadge` dropdown:

- `ItemMedia` with a plain icon, no tile: `database-1` for a formula, `database` for a variable. Never `percent`, which reads as the Percentage value type.
- The name, then the reference: the item's own text styles, Body M and Body S.
- At the right end, in how many places it is used: an `in-use-muted` `xs` `Badge` with the number alone, no icon. Its `Tooltip` counts them by place ("Portfolio Dashboards: 3"). No badge while nothing uses it.
- Before that badge, the pin (`ItemPin`).

The search matches names and references.

| | Formula | Variable |
| --- | --- | --- |
| Badges, in the first card's header | "Formula" | "Variable", "Predefined" with `lock` |
| Settings | Can be changed (`EditorField`) | Predefined, read only (`EditorValue`); the header's `info` says why, and that widgets use them |
| Name | `Input`; the card's title is the saved name ("New Formula" for a new one) | The card's title |
| Reference | `Input`: `namespace.key`, unique | Text |
| Description | `TextArea`, `full` | Text, `full` |
| Default Value Type | `SelectInput`: Currency, Number, Percentage, Date, Sq ft, Text | Text |
| Tags | A `MultiSelect`: a badge per tag, then Add Tag | Static badges |
| Period Aggregation | No | Sum, Sum annualized, First, Last, Avg, Avg time weighted, Min, Max |
| Legal Entity Aggregation | No | Sum, Avg, Sole |
| Expression | Its own card with an `ExpressionEditor`; it suggests every other formula and every variable | No |
| Sources | No | A card with a `single` `Item` per product the data comes from (Yardi, AppFolio, RealPage, Entrata, MRI Software, ResMan), one line like the items of Used In: a plain `link` icon, the product, and at the right end a `ContentsBadge` (as in the Objects dropdown) with the number of legal entities it is read for; its `Tooltip` lists them |
| Used In | Yes | Yes |

Sole is the legal entity aggregation of date variables (Acquisition date): dates of several legal entities are never combined, so it works only for an asset with one legal entity.

### Used In

One card, a group per place, in this order: Formulas, Portfolio Dashboards, Object Dashboards, Financial Dashboards, Compare Dashboards, PDF Templates, Excel Templates.

- `ItemGroupLabel` with an `xxs` `counter` badge, then one `single` button `Item` per place with the icon that kind of page has in the menu. A formula opens in the same editor; a dashboard or template opens its own page.
- Places that don't use the record are left out. Nothing uses it: an `Empty` size `s` ("Not Used Yet").
- A group shows 5 names, then a ghost Show All button with the count.
- Two columns while the card is at least `sm` (640px) wide; a group is never split.

## Saving

- Fields and the expression are saved together. The `FloatingFooter` shows from the first change: the number of changed settings ("2 changes"), Save Changes, and Discard Changes as its close button.
- Unsaved changes stay with their record while people look at another one; its item in the list shows an "Unsaved" `warning-muted` `xs` badge, before the number of places.
- A problem shows at its field (no name, a reference that is taken or has no namespace) or in the expression editor. Save Changes is disabled until all are fixed. In a longer record, where the field may be in a card out of view (an alert), Save stays enabled instead: it shows every problem and moves the focus to the first one.
- A renamed reference is updated in every formula that uses it.
- New Formula opens the same editor, empty, without Used In. The footer says "Not saved", with Save Formula and Discard Formula. Empty fields show no errors until people type.

## Rules

- One list and at most one open record. The page starts with one open; only a click on its pinned tab (or Back on a narrow screen) closes it.
- Cards keep one order: what people edit, then where the data comes from, then where it is used.
- Read-only settings are text, never disabled inputs.
- Card titles, names of groups, labels and buttons are Title Case; values and placeholders are sentence case. References use the text style of their place, never a monospace font.
- While loading, show skeletons shaped like the list and the cards.
- Only library components; no one-off markup.
