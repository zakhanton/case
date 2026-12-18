# Image

A photo cropped to fill a small frame: an asset, a unit, a document preview. Without a photo it shows a placeholder icon for what the photo stands for, so a missing photo never looks like an empty box or a broken image. Use it in tables (`TableCellContent` media), items and headers. For people, use `Avatar`.

## Sizes

| `size` | Box | Placeholder icon | Use |
| --- | --- | --- | --- |
| `xs` | `height1-25` (20px) square | 12px | `s` table rows |
| `s` | `height1-5` (24px) square | 16px | `m` table rows |
| `m` (default) | `height2` (32px) square | 16px | `l` table rows, two-line items |
| `l` | `height4` × `height3` (64 × 48px) | 24px | `xl` table rows (asset lists) |

## Content

1. **Photo** (`src`): cropped to fill (`object-cover`). While it loads, the frame is `surface-muted`.
2. **Placeholder**: when there is no `src`, or the photo fails to load. A `surface-muted` frame with a 1px `line` stroke and an `on-surface-muted` icon:

| `placeholder` | Icon | Use |
| --- | --- | --- |
| `asset` | `home` (the Assets menu icon) | Where a property photo belongs: asset lists, budgets, asset headers |
| `image` (default) | `img-alt` | Any other picture: units, documents, attachments |

The icon pack has no crossed-out image icon, so `image` uses the regular picture icon (`img-alt`).

## Look

| | |
| --- | --- |
| Shape | `rounded-sm` (4px); the photo is clipped to it |
| Stroke | Placeholder only: 1px `line` on the frame itself, so it follows the rounded corners all the way round |
| Background | `surface-muted` |

## Rules

- Never a bare `<img>` for a photo in the product UI: use `Image`, so a missing photo gets its placeholder.
- Pick the placeholder by what the photo stands for: `asset` for properties, `image` for everything else. All rows of one table use the same placeholder.
- `alt` describes the photo. Leave it empty when the text next to it already names the thing (a table row's name), so screen readers don't read it twice.
- In a table, match the size to the row height: `s` rows → `xs`, `m` → `s`, `l` → `m`, `xl` → `l`.
