# Tabs

Switches between views of the same subject inside a page or a container: a tab bar (`TabsList`) and one panel per tab. Based on [shadcn/ui Tabs](https://ui.shadcn.com/docs/components/base/tabs), with sRE tokens. Horizontal only (no vertical tabs), one size per variant.

## When to Use

- Two or more views of the same subject, one visible at a time.
- Use a `ButtonGroup` instead to change how the same content is shown (month or quarter, table or chart), and `Navigation` or links to go to another page.

## Parts

| Part | Use |
| --- | --- |
| `Tabs` | Root. Holds the `variant` and the selected tab (`value` + `onValueChange`, or `defaultValue`). Bar and panel are `gap-xxl` apart. |
| `TabsList` | The tab bar (`role="tablist"`). |
| `TabsTrigger` | One tab. Text, icon + text, or icon only. |
| `TabsContent` | The panel of one tab, shown only while that tab is selected. |

## Variants

| `variant` (on `Tabs`) | Look | Height | Width | Use |
| --- | --- | --- | --- | --- |
| `default` | Segmented: `surface-muted` track, `rounded-lg`, `p-s`; selected tab is a `surface` pill with `shadow-xs`, `rounded-md` | `height2` (32px) | full width of the container; tabs share it equally | Containers: popup, dropdown, modal, drawer |
| `line` | Underline: 1px `line` under the whole bar; selected tab has a 2px `line-selected` underline, the same color as its text and icon (`on-surface`) | `height3` (48px) | full width of the container | Pages: sections of a page, under the page header |

## Tab Content

| Content | Props | Notes |
| --- | --- | --- |
| Text | `children` | Title Case label: "Overview", "Rent Roll". |
| Icon + text | `icon`, `children` | 16px icon before the label, `gap-s`. |
| Icon only | `icon`, `label` | `label` is required: it is the accessible name and the native tooltip. `px-l` padding. |

Any text tab can have a `trailing` icon button (size `s`, `right-l`) for the record it stands for: Close (`close-round`, `ghost`) on a pinned formula, which removes the tab. Its icon has the color of the tab's own icon in every state. It is a button of its own, so a click on it does not select the tab. Only in `line` tabs: the `default` bar is too low for it.

Use regular icons only (2px stroke), and don't mix text, icon + text and icon-only tabs in one bar. One exception: a text "All" tab before icon-only tabs for each type (the objects of a `FilterBadge`).

Label text: `body-m` medium. Text tabs have `px-xl`.

## States

| State | `default` | `line` |
| --- | --- | --- |
| Unselected | `on-surface-muted` text | `on-surface-muted` text, no underline |
| Hover | `on-surface` text and icon; background doesn't change | `line-strong` underline, `on-surface` text |
| Selected | `surface` pill, `on-surface` text | `line-selected` underline, `on-surface` text |
| Disabled | `on-surface-disabled` text, no hover; skipped by the arrow keys | same |
| Focus | 2px `line-accent` outline inside the tab | same |

## Unselecting

With `deselectable` a click (or Enter, Space) on the selected tab unselects it: `onValueChange` gets `''` and no tab is selected. Only for tabs that are shortcuts to records, such as the pinned formulas of an `EditorPage`, where nothing has to be open. Tabs that switch the views of a page always have one selected.

## Overflow

When the tabs don't fit, the bar scrolls horizontally inside itself. The scrollbar is hidden; a `height1-5` (24px) shade in the bar's background color covers the edge that has hidden tabs (the shared scroll shades, as in `Container` and `Tooltip`). Selecting a tab (by click or keys) scrolls it into view. Labels never wrap or truncate.

## Keyboard

Tab moves focus to the selected tab and then into the panel. Left and Right arrows move to the previous or next tab and select it (wrapping around); Home and End go to the first and last tab.

## Rules

- At least two tabs. Keep labels short (one or two words). `deselectable` tabs that people add themselves are the exception: there can be one, and its label is the record's name as written.
- Tabs switch content in place; to go to another page use links or buttons.
- `line` on pages, `default` in containers.
- One bar per area; don't nest tab bars of the same variant.
