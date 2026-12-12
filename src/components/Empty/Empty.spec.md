# Empty

An empty state: shown in place of content that is not there yet or not found. No properties added, no search results, no documents uploaded, no notifications. It says what is empty, why, and what to do next. Based on [shadcn/ui Empty](https://ui.shadcn.com/docs/components/base/empty), with sRE tokens and components.

## When to Use

- A list, table, page section or container has no items to show.
- A search or filter returns nothing.
- Use an `Alert` instead for a problem with content that is there (a failed import, a missing value).

## Parts

| Part | Use |
| --- | --- |
| `Empty` | The block. Centered column; fills the width and height of its parent. |
| `EmptyHeader` | Media, title and description. Text wraps at `width23` (368px). |
| `EmptyMedia` | Optional icon tile (`variant="icon"`) or `Avatar` (`variant="default"`) above the title. Decorative. |
| `EmptyTitle` | What is empty, Title Case, one short line: "No Properties Yet", "No Results Found". |
| `EmptyDescription` | Why, and what to do, sentence case. One or two sentences. Links in it are underlined `on-surface-accent`. |
| `EmptyContent` | Optional buttons under the header, centered, `width23` wide at most, wrapping. |

## Sizes

| | `m` (default) | `s` |
| --- | --- | --- |
| Use | Pages, tables, modals, drawers | Popups, dropdowns, small cards |
| Padding | `p-xxxl` | `p-xxl` |
| Gap header → content | `gap-xxl` | `gap-xl` |
| Gap inside header | `gap-l` | `gap-m` |
| Icon tile | `height3` (48px), `rounded-xl`, 24px `Icon` | `height2` (32px), `rounded-lg`, 16px `Icon` |
| Avatar | `Avatar` size `m` | `Avatar` size `s` |
| Title | Header 5 (`text-h5`) | Body M medium |
| Description | Body M, `on-surface-muted` | Body S, `on-surface-muted` |
| Buttons | `Button` size `m`, `gap-xl` | `Button` size `s`, `gap-l` |

`EmptyMedia`, `EmptyTitle`, `EmptyDescription` and `EmptyContent` take the size from `Empty`; the icon size and button size are set on the `Icon` and `Button`.

## Look

| | |
| --- | --- |
| Alignment | Centered horizontally and vertically, text centered |
| Background | Transparent (the background of its parent) |
| Icon tile | `surface-muted` background, `on-surface-muted` icon, regular icons only |
| `outline` | 1px dashed `line` border, `rounded-xl`. Only for an empty area that stands on its own in a page (an upload area, an empty dashboard card). Never inside a table or container, which have their own border. |

## Buttons

- At most two: the main one `primary`, the other `outline`. Title Case labels ("Add Property", "Clear Filters").
- A secondary link ("Learn More") can follow them as a `ghost` `Button`.
- No buttons when there is nothing the user can do (no notifications).

## In Containers

- Table: one row with one cell spanning all columns (`colSpan`), the `Empty` inside, size `m`. Keep the header row.
- Modal or drawer: the only content of the body, size `m`.
- Popup or dropdown: the only content of the body, size `s`, under the header.
- Page: in the content area, size `m`, with `outline` when it marks an area of its own.

## Accessibility

`EmptyMedia` is hidden from screen readers; the title and description carry the meaning. When the empty state replaces search results, put it in a `role="status"` region so the change is announced.

## Rules

- Always a title. The description is optional but recommended.
- Do not use status colors: an empty state is neutral, not an error.
- One empty state per area.
