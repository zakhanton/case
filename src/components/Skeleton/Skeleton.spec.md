# Skeleton

Placeholder for content that is still loading: a pulsing shape the size of what will come. Keeps the layout in place, so nothing jumps when the content arrives.

## When to Use

- While a page, widget, list or table is loading and its layout is known.
- Not for actions the user waits on (saving, exporting): use the button's loading state or a `Toast`.
- Not for empty results: use `Empty`.

## Parts

| Part | Use |
| --- | --- |
| `Skeleton` | One shape. `shape`: `block` (default, `rounded-md`) or `circle` (`rounded-full`). Size it with size tokens (`h-height2 w-width15`, `size-height2`) or fractions (`w-1/2`). Or wrap known content (`children`: the previous value while a new one loads): it is hidden and gives the skeleton its exact size, `rounded-sm`, so columns and rows don't move. |
| `SkeletonText` | Text lines. `textStyle` (default `body-m`): each line is as tall as that style's line height, with a `rounded-sm` bar of 3/5 of it. `lines` (default 1): with more, the last line is 3/5 wide. |

## Look

| | Value |
| --- | --- |
| Color | `surface-muted` |
| Motion | Pulse (`animate-pulse`) |
| Accessibility | `aria-hidden`; the loading region gets `aria-busy` (the `AppShell` content area sets it) |

## Rules

- Mirror the real layout: same frames (`Widget`), same heights, same gaps. Put skeletons inside real frames rather than drawing the frames.
- Text widths vary (`w-1/2`, `w-2/3`) so a list does not look like a grid of identical bars.
- When new values load into content that is already there (a filter change), keep everything that doesn't change and put skeletons only over the values: `loading` on `KpiCard` and `Chart`, `Skeleton` around each value in a table.
- Never mix skeletons and spinners for the same content.
- Only tokens: no arbitrary sizes.
