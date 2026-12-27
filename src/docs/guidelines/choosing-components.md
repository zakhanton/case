# Choosing Components

Start from what people need to do, find it below, then read the component's spec for the details. Every spec has a When to Use section. If nothing here fits, add a component to the library first; never build a one-off in a page.

## Page

| The page is about | Use |
| --- | --- |
| Numbers, charts and tables that give an overview | `DashboardPage` |
| One list of records to search, filter and open | `ListPage` |
| One record: a budget review, an asset | `DetailPage` |
| Many small records to look up and edit one after another | `EditorPage` |
| Something else | `AppShell`, and ask whether it should become a template |

## Something That Opens

| What it holds | Use |
| --- | --- |
| The name of an icon button, or a short explanation | `Tooltip` |
| A menu or a small panel opened from a button | `Container` `popup` |
| Options of a field or filter | `Container` `dropdown` (already in `SelectInput`, `DatePicker` and `FilterBadge`) |
| A yes or no decision before something happens | `Container` `modal` with `confirmation` |
| A short form or settings that must be finished or cancelled | `Container` `modal` |
| Details or comments next to the page, which stays usable | `Container` `drawer`; for comments `ThreadPanel` |
| A long task, or something people link to | A page, not a container |

Never open a modal from a modal.

## Telling People Something

| Situation | Use |
| --- | --- |
| A field has a wrong or missing value | The `error` of that field |
| Something about this page or section needs attention and stays true until it is fixed | `Alert` |
| A value crossed a threshold people set | The `alert` of its `KpiCard`, and a notification in the Inbox (see the `AlertStation` page) |
| Something happened elsewhere or in the background, and the spec of the flow asks for a notice | `Toast` |
| People must decide before going on | Confirmation modal |
| There is nothing to show yet, or no results | `Empty` |
| Content is loading | `Skeleton` |
| The state of one record | Status `Badge` (`-muted`) |

People's own action needs no message when the result is already on screen.

## Choosing and Setting

| What people choose | Use |
| --- | --- |
| One of 2 to 5 options worth comparing | `RadioGroup` |
| One option from a longer list | `SelectInput` |
| Any number of a few fixed options | `CheckboxGroup` |
| Any number of options from a longer list: tags, people | `MultiSelect` |
| Limits that trigger an alert | `ThresholdBuilder` |
| On or Off, applied right away | `Switch` |
| Yes or no, applied with Save | `Checkbox` |
| How the same content is shown (month or quarter, table or chart) | `ButtonGroup` |
| Which view of a subject is open | `Tabs` |
| A date in a form | `DatePicker` |
| The date or period of a widget or dashboard | `PeriodPicker` |
| Which objects or legal entities a page shows | `FilterBadge` |
| Which objects match some conditions | `ObjectFilters` |

## Showing Data

| What it is | Use |
| --- | --- |
| One headline number and its change | `KpiCard` |
| A trend, a comparison or a share | `Chart` in a `Widget`; targets and limits as its `reference` lines |
| Exact values in several columns | `Table` |
| Rows with one or two lines of text | `Item`s in an `ItemGroup` |
| A person | `Avatar` |
| An asset photo or another picture | `Image` |
| A file in a message | `Attachment` |

## Acting

| The action | Use |
| --- | --- |
| The main action of a page or modal | One `primary` `Button` |
| Any other action | `outline` `Button`; `ghost` where space or attention is limited |
| A well-known action in a toolbar or header | `IconButton` with a `label` |
| An action in a table cell | `ghost` `Badge` size `s`, or a `TableAction` |
| Actions for selected rows | `FloatingFooter` |
| Cancel and confirm in a modal | `ModalFooter` |
| Delete, remove, archive | `danger` `Button`, after a confirmation modal |
