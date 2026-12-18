# Image

A photo of an asset, a unit or an upload, cropped to fill a fixed frame. When there is no photo, or it fails to load, a placeholder icon shows instead, so rows and lists keep their shape. For people use `Avatar`.

## Look

- Frame: `rounded-sm`, 1px `line` stroke, `surface-muted` background. The stroke is the frame's border and the photo sits inside it, so the stroke is whole at the corners, with or without a photo.
- Photo: cropped to fill (`object-cover`).
- Placeholder: a centered `Icon` in `on-surface-muted`.

## Sizes

| `size` | Frame | Placeholder icon | Use |
| --- | --- | --- | --- |
| `xs` | `height1-25` (20px) square | 12px | `s` table rows |
| `s` | `height1-5` (24px) square | 12px | `m` table rows, small horizontal attachments |
| `m` (default) | `height2` (32px) square | 16px | `l` table rows, two-line items, attachments |
| `l` | 64 × 48px (`w-height4` × `h-height3`) | 20px | `xl` table rows (asset lists) |
| `fill` | the parent's size; no stroke or radius of its own | 24px | inside a media slot that draws the frame (`AttachmentMedia`, vertical image card) |

## Placeholder Variants

| `placeholder` | Icon | Use |
| --- | --- | --- |
| `image` (default) | `img-box-off` (crossed-out picture) | Any other picture: uploads, documents, units |
| `asset` | `home` (the Assets icon in navigation) | Where an asset photo belongs: asset and budget lists |

## States

| State | Shows |
| --- | --- |
| Photo | The photo |
| No `src` | Placeholder |
| Load error | Placeholder (resets when `src` changes) |

## Accessibility

`alt` is the text alternative. Leave it empty (default) when the name is next to the picture, as in table rows and lists; the picture is then hidden from screen readers.

## Rules

- Use `Image` for every photo in the library and pages; never a bare `<img>`.
- Pick the placeholder by what the photo would show: `asset` for buildings, `image` for the rest.
- `TableImage`, `ItemMedia variant="image"` and `AttachmentMedia variant="image"` use it.
