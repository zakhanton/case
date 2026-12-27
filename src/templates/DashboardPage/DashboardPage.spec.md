# DashboardPage

Page template for dashboards: an `AppShell` whose content area holds a grid of rows of `KpiCard`s and `Widget`s. Items in the same row have the same height; a row holds at most 3 items; the number of columns follows the width of the content area. A template, not a library component: it lives in `src/templates` and uses only library components.

## When to Use

- Portfolio, asset and budget analysis dashboards: KPI cards, chart widgets and table widgets.
- Not for one list of records (`ListPage`).

## Parts

| Part | Use |
| --- | --- |
| `navigation` | As in `AppShell`: a `Navigation`. |
| `header` | A `PageHeader` with the dashboard's title, favorite toggle and filters (see Header). |
| `date` | The dashboard date picked in the header. KPI cards, table widgets and snapshot charts show data as of it; widget date pickers that use `useWidgetDate` follow it (see Dashboard Date). |
| `alert` | An `Alert` above the rows, full width (`pb-xxl`): the triggered alert people came to review, from the Inbox or the Alert Station. It names the value and the threshold, and its buttons act on the alert (Mark as Reviewed, Edit Alert). The KPI card of the same formula or variable is marked too (`KpiCard` `alert`). |
| `children` | `DashboardRow`s, top to bottom. |
| `DashboardRow` | One row: up to 3 `KpiCard`s or `Widget`s. They share a line and stretch to the height of the tallest one. |
| `DashboardItem` | Wraps an item to set its `width`: `third`, `half`, `two-thirds` or `full`. Items without a `width` share what the others leave, evenly: 1 item full, 2 halves, 3 thirds, and next to a `two-thirds` item a third. |
| `DashboardGrid` | The rows' container (used by `DashboardPage`; on its own only outside a page, like the Breakpoints example). |
| `loading` | First load, before the rows are known: the content area shows `skeleton` and gets `aria-busy`. Menu and page header stay. |
| `skeleton` | Placeholder while `loading`. Default `DashboardPageSkeleton`: a row of three KPI cards and a two-thirds + one-third chart row, `Skeleton`s in real `Widget` frames. `tableRows` adds a full-width table widget between them. |

## Header

A `PageHeader`: the title, then in `badges`, left to right:

| Part | Component | Default |
| --- | --- | --- |
| Favorite | `FavoriteButton`: a regular star; while on, a filled star in the warning color | Off |
| Objects | `FilterBadge` `selection="switchable"` with the `kinds` assets (`building`), funds (`bubble`) and segments (`pie-chart`), icon `3d-box`: one object at a time, or several with "Select multiple" (see Objects) | One asset; the badge shows its name |
| Legal entities | `FilterBadge` `selection="multiple"` `badgeText="count"`, icon `group-share`, `allLabel` "All legal entities" (the list's first item): the entities of the selected objects' assets, grouped by asset when there are several. The badge shows selected of available ("2 of 2", "1 of 2"); an asset's only entity shows its name | Every entity of the selected assets |
| Date | `PeriodPicker` `variant="badge"` `selection="single"`, presets Yesterday, End of last month, End of last quarter, End of last year, custom day; shows the date (`MM/DD/YYYY`). One day, never a period; never today (data may not be complete) | Yesterday (`12/14/2026` in the examples) |

Then the actions on the right: object filters (`ObjectFilters`, the "Filter" button) and More. On a phone the header stacks and the favorite and filters take the second line, wrapping (see `PageHeader`).

The filters apply to every widget at once. A new selection of several objects or legal entities reaches the widgets only after Apply in the dropdown's floating footer (see FilterBadge); picking a single object applies right away. Legal entities depend on the assets of the selected objects (an asset usually has one or two, rarely three):

- An asset that comes in later, by itself or with a fund or segment, brings all of its legal entities, selected.
- An asset no longer in any selected object takes its legal entities with it.
- The entities of the assets that stay keep their choice.
- At least one object and one legal entity stay selected.

### Objects

The dashboard shows data for objects:

| Object | What it is | In the list |
| --- | --- | --- |
| Asset | One property. All are in the USA and residential: multifamily, affordable or premium, some mixed use (retail on the ground floor) | Type and place ("Premium, mixed use · Austin, TX"), a badge with the number of its legal entities (names in the tooltip), a favorite star |
| Fund | Several assets | States of its assets ("AZ, NC, TN, TX"), a badge with the number of its assets, a favorite star |
| Segment | Assets, funds or both | States of its assets, a badge with the number of assets and one with the number of funds, a favorite star |

The widgets show the assets of every selected object together; an asset that is in several of them counts once. The dropdown has the tabs All, Assets, Funds, Segments and Favorites. It lists favorites first, then assets, funds and segments, each alphabetically, without group headings (see FilterBadge, Kinds).

### Object Filters

The "Filter" button (`ObjectFilters`) opens the object filters in two groups, with a "More Filters" button at the bottom for all the others:

- **Saved Filters**: filters people saved, applied in one click.
- **Quick Filters**: the filters used most often: State, City, Class, Occupancy, Unit Count, NOI. How each one picks its values is specified later.

A saved filter selects objects and legal entities: those that meet its conditions on formulas and variables ("Bottom 5 Occupancy", "NOI Top Performers"), or, without conditions, a fixed set. It is always in sync with the object and legal entity filters:

- Applying a saved filter sets both of them, and the widgets load the new values. The button shows the filter's name.
- With conditions it selects every legal entity of the assets it finds; without, exactly the saved legal entities.
- Any change made by hand to the objects or legal entities resets the saved filter: the button says "Filter" again and the new selection stays. Opening a dropdown, or closing it without Apply, resets nothing.
- A new dashboard date keeps the filter and checks its conditions again for that date, so its assets can change. When nothing meets them any more, the filter is reset and the selection stays.
- A selection of several objects, applied or not, can become a saved filter or a segment: "Save as Filter" and "Save as Segment" next to Apply in the object dropdown's floating footer (`onSaveAsFilter`, `onSaveAsSegment`), which always shows while 2 or more objects are selected.

### Loading New Values

A new selection in the header (objects, legal entities, a saved filter or the dashboard date) loads new values, which usually takes a couple of seconds. Until they arrive:

- The page keeps its rows, widgets and scroll position; nothing moves.
- Every widget keeps its frame, title, date and actions, and shows a skeleton in place of its values: `loading` on `KpiCard` and `Chart`, a `Skeleton` around every value in a table. Its `Widget` gets `aria-busy`.
- The badges already show the new selection, and the filters stay usable: another change while loading starts over.
- A widget shows its values as soon as its own data is there; it doesn't wait for the others.

Old values never stay on screen next to a new selection. The page's own `loading` (`DashboardPageSkeleton`) is only for the first load.

## Dashboard Date

The date badge sets the day the dashboard shows data for:

- Every widget (charts and table widgets) has its own date picker that shows the dashboard date. People can pick another date for one widget, to explore formula and variable values on other dates; it keeps it until the dashboard date changes, then follows the new one.
- Charts over a period (NOI, occupancy, GRI/EGI, operating expenses) also have their own period picker after the date; the dashboard date doesn't change it.
- KPI cards have their own date picker (`KpiCard` `date`, no period) that follows the dashboard date. Widget and KPI date pickers are ghost calendar icons while they show the dashboard date and turn into date buttons when people pick another date (see `Widget`, Date and Period). Their comparison periods, like the column periods of table widgets, are widget settings (to be specified).

See `PeriodPicker`, Dashboard Date.

## Breakpoints

The grid measures its own width (the content area: screen minus menu minus `xxl` on each side), not the screen, with container breakpoints `cq-md:` and `cq-lg:` that use the same values as the `md` and `lg` breakpoint tokens. Collapsing the menu widens the content area, so it can add a column.

| Content area width | Columns | Column width (`gap-xxl`) |
| --- | --- | --- |
| Below `md` (768px) | 1 | Full width |
| `md` (768px) to `lg` (1024px) | 2 | 376 to 504px |
| From `lg` (1024px) | 3 | 331px and wider |

Below `lg` (1024px: phones, tablets in portrait) the menu is a drawer (see `AppShell`), so the content area gets the whole screen: a 768px tablet has 2 columns, a phone 1.

Typical screens: 1280px with the menu open gives a 928px content area (2 columns), with the menu collapsed about 1180px (3 columns); 1440px and wider give 3 columns either way. A column is never narrower than about 330px, the width a KPI card and a widget toolbar with a period picker need.

## Item Widths

| `width` | 3 columns | 2 columns | 1 column |
| --- | --- | --- | --- |
| `third` | 1/3 | 1 column, or full when unpaired | Full |
| `half` | 1/2 | 1 column | Full |
| `two-thirds` | 2/3 | 1 column, next to its third | Full |
| `full` | Full | Full | Full |

Allowed rows: three thirds, two halves, two-thirds + third (either order), one full. On 2 columns the items of a row pair up in order, one column each; the item left without a partner (the third of three thirds) takes the full line, so a row never leaves a hole.

## Layout

| | Value |
| --- | --- |
| Shell | `AppShell`: content area clipped `xxl` left and right, `pb-xxl` |
| Between rows | `gap-xxl` |
| Between items | `gap-xxl`, both directions |
| Item height | Stretches to the tallest item in its line; the widget's content stays at the top |

## Rules

- At most one alert, and only when people opened the dashboard to review it. A crossed threshold by itself marks the KPI card, nothing more.
- At most 3 items per row; widths add up to one row at most. A 4th KPI goes in the next row.
- Items wrap inside their row, never into the next one, so a KPI card never stretches to a chart's height.
- Put items of the same kind and similar height in a row: KPI cards together, charts together (same chart size), so stretching adds little empty space.
- Tables with many columns get `width="full"` and scroll horizontally inside their widget.
- On the first load, show a skeleton shaped like the dashboard's rows. After a filter change, every widget shows its own skeleton (see Loading New Values). The header and its filters stay.
- Widget date pickers on a dashboard use `useWidgetDate`, so they follow the dashboard date. Period pickers stay with their widget.
- Only library components in the rows.
