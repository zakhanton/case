# Pagination

Moves between pages of a long list or table. Based on [shadcn/ui Pagination](https://ui.shadcn.com/docs/components/base/pagination), with sRE tokens. It reuses `Button` and `IconButton` variants and sizes; it has no colors of its own.

## When to Use

- Under a table or list with more records than fit one page.
- Not for a few steps or views: use `Tabs`.

## Parts

| Part | Element | Use |
| --- | --- | --- |
| `Pagination` | `nav` (`aria-label="Pagination"`) | Root. Pages are centered; with `PaginationPerPage` it goes left and the pages right, `gap-xxl`. |
| `PaginationContent` | `ul` | The row of items, `gap-xs`. |
| `PaginationItem` | `li` | One link, Previous/Next or ellipsis. |
| `PaginationLink` | `button` | A page number. `isActive` marks the current page. |
| `PaginationPrevious` | `Button` / `IconButton` | Ghost button: `expand-left` icon + "Previous". |
| `PaginationNext` | `Button` / `IconButton` | Ghost button: "Next" + `expand-right` icon. |
| `PaginationEllipsis` | `span` | `meatballs-menu` icon, `on-surface-muted`, hidden from screen readers. Not clickable. |
| `PaginationPerPage` | `label` + `SelectInput` | Optional, first inside `Pagination`. "Rows per page" (`body-s`, `on-surface-muted`) and a size `s` `SelectInput`, `gap-l`, `w-20`. Options default to 10, 20, 50, 100 (`options`, `value`, `onChange`, `label`). |

Helper: `paginationRange(page, pageCount, siblings = 1)` returns the pages to show (numbers and `'ellipsis'`): first, last, the current page with one sibling on each side. Up to 7 pages shows every page; above that the list always has 7 items, so the buttons don't jump while paging.

## Size

One size only: the small Button size, `height1-5` (24px). Previous/Next are size `s` buttons, page links have min width `height1-5`, `px-xs`, `body-s` medium; the per page dropdown is a size `s` `SelectInput`.

Links are square for one- and two-digit numbers and grow wider for longer ones. Numbers use tabular figures.

## Variants

Previous/Next show a label by default. `iconOnly` turns them into ghost `IconButton`s for narrow places (drawer, table footer); `label` stays the accessible name and tooltip.

## States

| State | Look |
| --- | --- |
| Page | `ghost` button |
| Hover / pressed | `ghost-hover` / `ghost-pressed` |
| Current page | `outline` button (`line` stroke), `aria-current="page"` |
| Disabled | Previous on the first page and Next on the last: `ghost-disabled` |
| Focus | 2px `line-accent` outline, as Button |

## Rules

- Labels are Title Case: "Previous", "Next".
- Always disable Previous on the first page and Next on the last; don't hide them.
- Use `paginationRange` rather than listing pages by hand, so all paginations behave the same.
- Pages change in place (`onClick`); the component renders buttons, not links.
- When the page size changes, go back to page 1.
- Use regular icons only; the defaults are `expand-left`, `expand-right` and `meatballs-menu`.
