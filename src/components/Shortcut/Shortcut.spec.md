# Shortcut

Shows a keyboard key or key combination, such as `⌘ K` or `Ctrl + B`. Used next to menu items, in tooltips, in buttons and in help text. It is static: it never reacts to hover or clicks.

Two parts:

- **`Shortcut`**: one key, rendered as `<kbd>`. Its label is a letter, a word (`Ctrl`, `Enter`) or a symbol (`⌘`, `⇧`, `⌥`, `⌃`), with an optional icon (for example `arrow-top` or `return`).
- **`ShortcutGroup`**: a key combination. Puts several `Shortcut` keys in a row, `gap-s` (4px) apart. Separators between keys (`+`, `then`) are plain text and take the group's `text-body-s`, `text-on-surface-muted`.

## When to Use

- To show the keys of an action, in its button, menu item or tooltip.
- Use a `Badge` instead for any other short label.

## Colors

Surface tokens, since the shortcut is non-interactive: background `bg-surface-muted`, label and icon `text-on-surface-muted`. No border.

## Sizes

| Size | Height and min width | Padding X | Label | Icon |
| --- | --- | --- | --- | --- |
| `xxs` | `h-height1`, `min-w-height1` (16px) | `px-xs` (2px) | `text-body-s font-medium` (Body S medium, 12/16) | 12px |
| `xs` (default) | `h-height1-25`, `min-w-height1-25` (20px) | `px-s` (4px) | `text-body-s font-medium` (Body S medium, 12/16) | 12px |
| `s` | `h-height1-5`, `min-w-height1-5` (24px) | `px-s` (4px) | `text-body-m font-medium` (Body M medium, 14/20) | 16px |

A single character is a square key (min width = height); longer labels grow wider. Corners are `rounded-sm` (4px). Icon and label are `gap-s` (4px) apart.

Use `xxs` inside size `s` buttons, `xs` in menus, tooltips and inline text, `s` next to M-size controls.

## States

None. A shortcut has no hover, pressed, focus or disabled state.

## Props

- `Shortcut`: `children` (label), `icon` (icon name, rendered with `<Icon>`), `size`.
- `ShortcutGroup`: `children` (`Shortcut` keys and separators).

## Rules

- One `Shortcut` per key. Put combinations in a `ShortcutGroup`; never write `⌘K` in one key.
- Use symbols for macOS modifiers (`⌘`, `⇧`, `⌥`, `⌃`) and words for Windows ones (`Ctrl`, `Shift`, `Alt`).
- Keep the same size for every key in a group.
- Never color a shortcut separately; it always uses the surface-muted set.
