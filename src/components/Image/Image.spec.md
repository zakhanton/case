# Image

A picture cropped to fill its box: an asset photo in a table or list, an image attachment preview. Without a picture (no `src`, or it fails to load) it shows a placeholder, so a missing photo never leaves an empty or broken box.

## Sizes

| Size | Box | Radius | Placeholder icon | Use |
| --- | --- | --- | --- | --- |
| `xs` | `height1-25` (20px) square | `rounded-sm` | 12px | Table rows `s` |
| `s` | `height1-5` (24px) square | `rounded-sm` | 16px | Table rows `m` |
| `m` (default) | `height2` (32px) square | `rounded-sm` | 16px | Table rows `l`, `ItemMedia variant="image"` |
| `l` | `w-height4` × `h-height3` (64 × 48px) | `rounded-sm` | 20px | Table rows `xl` (asset photos) |
| `fill` | the whole box of its parent | none (the parent clips it) | 24px | `AttachmentMedia variant="image"` previews |

`TableImage` picks the size from the table's row height.

## Placeholders

| `placeholder` | Icon | Use |
| --- | --- | --- |
| `asset` | `building` | Where an asset photo belongs: assets, properties, buildings, units |
| `image` (default) | `img-off` | Any other picture |

The placeholder is a `surface-muted` box with a 1px `line` stroke (an inset ring, so it follows the rounded corners) and the icon centered in `on-surface-muted`. A picture has no stroke, and neither has a `fill` placeholder (its parent, such as the attachment card, draws the frame).

## Rules

- Use `Image` for every picture in components and pages, never a bare `<img>` (`Avatar` keeps its own photo → initials → icon fallback).
- Pick the placeholder by what the picture would show: `asset` for asset photos, `image` otherwise.
- Give `alt` only when the picture carries information; decorative pictures (next to their name) keep the default empty `alt`.
- `building` and `img-off` are regular icons added to the icon set for these placeholders.
