# Image

A picture in a fixed frame: an asset or unit photo, an uploaded image, a preview. The picture is cropped to fill the frame. While there is no picture (no `src`, or it fails to load) the frame shows a placeholder, so rows and cards keep their layout.

## When to Use

- An asset or unit photo, an uploaded picture or a preview.
- Use `Avatar` instead for people, and `Attachment` for files in a message.

## Variants

| `placeholder` | Placeholder icon | Use |
| --- | --- | --- |
| `image` (default) | `img-box-off` (a crossed-out image) | Any picture that isn't an asset photo: uploads, previews, documents with images. |
| `asset` | `building` | Asset and unit photos. |

## Look

| | Picture | Placeholder |
| --- | --- | --- |
| Fill | photo, cropped to fill (`object-cover`) | `surface-muted` |
| Stroke | none | 1px `line`, following the rounded corners |
| Radius | `rounded-sm` | `rounded-sm` |
| Icon | none | `on-surface-muted`, centered |

## Sizes

The frame size comes from where it is used; set it with size tokens in `className` (`size-height2`, `h-height3 w-height4`), never arbitrary values. Pick the icon size (`iconSize`) to fit the frame:

| Frame | `iconSize` |
| --- | --- |
| under 24px (`height1-25`) | 12 |
| 24–40px (default) | 16 |
| 48px and more | 24 |

Components that hold images size them for you: `TableImage` (by row height: 20px, 24px, 32px, 64 × 48px), `ItemMedia variant="image"` (32px) and `AttachmentMedia variant="image"` (tile, or across a vertical card without its own radius and stroke).

## States

- **Loaded:** the photo.
- **No picture / failed to load:** the placeholder. A failed URL falls back to the placeholder; a new `src` tries again.

## Props

`src`, `alt` (default empty), `placeholder` (`image` | `asset`, default `image`), `iconSize` (12 | 16 | 20 | 24 | 32, default 16), plus native `<img>` attributes. Renders `<img data-slot="image">`, or a `<span data-slot="image">` for the placeholder.

## Rules

- Every picture in the library and in pages is an `Image` (or a component built on it, such as `TableImage`); never a bare `<img>` (the browser draws a broken-image outline with no picture, and it ignores the rounded corners).
- Use `placeholder="asset"` wherever the picture is an asset or unit photo.
- Leave `alt` empty when the text next to the image already names it (a table row title, an item title); otherwise describe the picture in sentence case.
- `Avatar` is for people, not `Image`.
