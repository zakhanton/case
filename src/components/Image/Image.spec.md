# Image

A photo: an asset, a unit, an attachment preview. It is cropped to fill a fixed size, so rows and cards keep their shape whatever the photo's proportions. When there is no photo, or it fails to load, a placeholder takes its place.

## Sizes

| `size` | Box | Placeholder icon | Use |
| --- | --- | --- | --- |
| `xs` | `height1-25` (20px) square | 12px | `s` table rows |
| `s` | `height1-5` (24px) square | 16px | `m` table rows |
| `m` (default) | `height2` (32px) square | 16px | `l` table rows, `ItemMedia variant="image"` |
| `l` | `height4` × `height3` (64 × 48px) | 24px | `xl` table rows: asset photo thumbnails |
| `fill` | The parent's size and shape | 24px | Previews inside a frame that clips them (`AttachmentMedia variant="image"`) |

## Look

| | Photo | Placeholder |
| --- | --- | --- |
| Radius | `rounded-sm` (`fill`: none, the parent shapes it) | `rounded-sm` |
| Background | `surface-muted` while loading | `surface-muted` |
| Stroke | None | 1px `line`, following the rounded corners (`fill`: none) |
| Content | The photo, cropped to fill (`object-cover`) | A muted icon (`on-surface-muted`), centered |

## Placeholders

`placeholder` says what the picture stands for, which picks the icon:

| `placeholder` | Icon | Use |
| --- | --- | --- |
| `asset` | `home` (a building, as the menu's Assets item) | Asset and unit photos: tables of assets, budgets, units |
| `image` (default) | `img-box-off` (a crossed-out picture) | Any other picture: attachments, documents, people's uploads |

`img-box-off` is not in the original icon pack: it was drawn for this placeholder in the regular style (the pack's `img-box` with a slash, as in `view-hide`).

## Props

- `src`: photo URL. While it is missing or fails to load, the placeholder shows.
- `alt`: text alternative. Leave it out when the picture sits next to its own text (a table row's name): it is then decorative and hidden from screen readers.
- `size`: `xs`, `s`, `m` (default), `l` or `fill`.
- `placeholder`: `image` (default) or `asset`.
- Native `<span>` attributes.

## Rules

- Use `Image` for every photo in the library and pages: never a bare `<img>`. In tables use `TableImage` (sized by the row height), in items `ItemMedia variant="image"` with a size `m` `Image`, in attachments `AttachmentMedia variant="image"` with a `fill` `Image`.
- Always set `placeholder="asset"` for asset and unit photos, so a missing photo still reads as a building.
- People are not images: use `Avatar`.
