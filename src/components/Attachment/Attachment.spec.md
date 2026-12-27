# Attachment

A file or image added to a message: its media, name, details, upload state and actions. Used in the `MessageInput` while files are added, inside messages, and in upload lists. Based on [shadcn/ui Attachment](https://ui.shadcn.com/docs/components/base/attachment), with sRE tokens and components.

## When to Use

- A file or image that belongs to a message, or a file being uploaded.
- Use `Image` instead for a picture that is part of the content (an asset photo), and an `Item` for a document in a settings list.

## Parts

| Part | Use |
| --- | --- |
| `Attachment` | The card: `surface`, 1px `line` stroke (`line-danger` on error), `rounded-lg`. Takes `state`, `size`, `orientation`, `progress`. |
| `AttachmentMedia` | `variant="icon"` (default): a `surface-muted` tile with a `line` stroke and an `Icon` (`file-dock` for documents, `img-box` for images). `variant="image"`: an `Image` preview, cropped to fill (in a vertical card without its own radius and stroke). |
| `AttachmentContent` | Title and description. Takes the free width. |
| `AttachmentTitle` | File name, one line, truncated. |
| `AttachmentDescription` | Details, Body S, `on-surface-muted`: "PDF · 2.4 MB", "Uploading · 64%". On error, the reason in `on-surface-danger`. |
| `AttachmentActions` | Ghost `xs` `IconButton`s at the end: remove (`close-round`), retry (`refresh`), download (`download`). |
| `AttachmentTrigger` | Makes the whole card open the file (a link with `href`, or a button). Needs an `aria-label` ("Open lease.pdf"). |
| `AttachmentGroup` | A set of attachments, `gap-l` apart. `layout="row"` (default): one line scrolling sideways with left and right shades. `layout="wrap"`: wraps. |

## Sizes

| | `m` (default) | `s` |
| --- | --- | --- |
| Height (horizontal) | `height3` (48px) | `height2` (32px) |
| Padding, gap | `px-l`, `gap-l` | `px-m`, `gap-m` |
| Media tile | `height2` (32px), 16px `Icon` | `height1-5` (24px), 12px `Icon` |
| Text | Title Body M over description Body S | Title Body S and description side by side, one line |

Horizontal cards are `width15` (240px) wide by default; set another width in a list (`w-full`).

## Orientation

- `horizontal` (default): media beside the text. For documents.
- `vertical`: an image preview above the text, card `w-40` (160px), image `h-28` (112px). For photos. Actions float over the top right corner of the image as `outline` `xs` `IconButton`s, so they stay visible on any photo.

## States

| State | Look | Description |
| --- | --- | --- |
| `done` (default) | Default | Type and size |
| `uploading` | Title `on-surface-muted`, image at half opacity, a `xs` (2px) `accent` progress bar along the bottom edge on `surface-muted` (when `progress` is set) | "Uploading · 64%" |
| `error` | `line-danger` stroke, media icon `on-surface-danger` | The reason, `on-surface-danger`; add a retry action |

## Clickable

With an `AttachmentTrigger` the card gets the `ghost-hover` and `ghost-pressed` backgrounds and a focus outline; actions stay above it and clickable.

## In Context

- Message input: `AttachmentGroup` (row) of `m` horizontal cards or `vertical` image cards, each with a remove action, above the text.
- Messages: in the sender's `Bubble` (`muted` or `accent`) under the text, or without a bubble for images sent alone; `AttachmentGroup layout="wrap"`, each card with an `AttachmentTrigger` and a download action.

## Rules

- Always show the file type and size; on error show the reason and a retry action.
- The name of the file is written as it is, never recapitalized.
- Remove, retry and download are the only actions on the card.

## Accessibility

- Action buttons name the action and the file ("Remove lease.pdf").
- An uploading card is `aria-busy` and has a `progress` element named "Upload progress".
- The error is told by the description text, not only by color.
