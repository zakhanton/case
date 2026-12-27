# Header

The top row of a page, a modal, a drawer, a popup or a dropdown: its title and the controls that belong to it.

Three parts:

- **`PageHeader`**: the top of a page.
- **`PanelHeader`**: the header of a modal or a drawer (`Container` `header` slot).
- **`PopupHeader`**: the header of a popup or a dropdown (`Container` `header` slot).

## When to Use

- `PageHeader`: once at the top of every page. `PanelHeader`: every modal and drawer. `PopupHeader`: a popup or dropdown that needs a title or its own actions.
- Use `WidgetHeader` instead inside a dashboard widget.

## Page Header

Structure, left to right, `gap-xxl` between the parts:

1. Back button (`onBack`, optional): `outline` `IconButton`, size `m`, icon `expand-left`. Only when a previous page exists.
2. Title (`title`): `text-h3`, `on-surface`. It can have two text layers, `gap-l` apart: first `backTitle` in `on-surface-disabled`, then the current page name in `on-surface`. With a back button, `backTitle` is the previous page name; without one, it is the section or list the page belongs to ("Operational Budgets" + "Internal · 2027", "Mapping" + "Units").
   - Title control (`titleAction`, optional): attached to the title, `gap-xs` after it, so it reads as part of the title rather than a separate control. A size `s` `ghost` `IconButton` with `expand-down` that switches what the page shows (another stage and year of a budget list).
3. Badges (`badges`, optional): size `s` `Badge`s for actions or more information, `gap-xl` apart. A badge that switches a value (status, version) has a trailing `expand-down` and opens a dropdown `Container` under it, its options as `Item`s.
   - Dashboards: first a favorite toggle (`FavoriteButton`), then the filters: objects (assets, funds, segments) and legal entities (`FilterBadge`), then the dashboard date (`PeriodPicker` `variant="badge"` `selection="single"`). Their object filters (`ObjectFilters`) come first in the actions.
4. Actions (`actions`, optional): size `m` `Button`s at the right side, `gap-xl` apart. No more than 3; when more actions are needed, the last one is a "More" icon button (`meatballs-menu`) that opens a popup.

| | |
| --- | --- |
| Height | `h-height4` (64px); with a second line, as much as it needs (see Wrapping) |
| Padding X | `px-xxl` |
| Background | `surface` |
| Layer | None of its own. A dropdown opened from the header (a status badge, the title control) carries `z-20`, so it lies over the page content and over a side panel that lies over the page (see the AppShell layers) |

Menu button: in an `AppShell` on a narrow screen (drawer mode, under `lg`, 1024px) the header starts with the menu button (`NavigationMenuButton`, ghost `m`, `menu` icon) in place of the menu's logo. It opens the menu drawer. Nothing to set: the header adds it.

### Wrapping

When the badges and actions don't fit next to the title (many filter badges, a tablet), they move together to a second line under the title: badges on the left, actions on the right, `xl` above and below them. The title keeps its full width; it truncates only when it alone is wider than the header. The badges wrap onto more lines when they don't fit one. No setting: the header wraps on its own.

### Narrow Page Header

When the header itself is narrower than `sm` (640px: phones), measured with a container query, it stacks instead of cutting the title short:

1. First line, `height4`, `gap-l`: menu button, back button, title. `backTitle` moves above the title as a Body S line (`on-surface-disabled`), so the current page keeps the room; the title control sits next to the title line.
2. Second line, `gap-l`, `pb-xl`: badges on the left, actions on the right. Badges wrap when they don't fit.

The header grows to fit the two lines. Without badges and actions there is no second line.

## Panel Header (Modal, Drawer)

Structure:

1. Title (`title`): `text-h4`, `on-surface`.
2. Subtitle (`subtitle`, optional): under the title, `text-body-s`, `on-surface-muted`.
3. Action (`action`, optional): one `ghost` `IconButton`, size `s`, before the close button.
4. Close button: `ghost` `IconButton`, size `s`, icon `close-round`, at the right side. Calls `onClose`. Always there, except in a confirmation modal.

In a confirmation modal (`Container` `confirmation`): one centered title line only (no subtitle; `subtitle` is ignored), there are no icon buttons (no close button, no `action`; actions are in the footer only) and never a bottom stroke, even with `divider`.

| | Title only | Title and subtitle |
| --- | --- | --- |
| Height | `h-height3` (48px) | `h-height4` (64px) |
| Padding X | `px-xxl` | `px-xxl` |
| Bottom stroke | none by default; 1px `line` only with `divider` | none by default; 1px `line` only with `divider` |

The header has the container's `surface` background. By default nothing separates it from the body: while the body is scrolled down, the body's top shade marks the hidden content (see Container). Add the stroke (`divider`) only when a design explicitly asks for it. Give the title an id (`titleId`) and name the modal or drawer with `aria-labelledby`.

## Popup Header (Popup, Dropdown)

Structure:

1. Title (`title`): `text-h5`, `on-surface`.
2. Actions (`actions`, optional): `s` `ghost` `IconButton`s at the right side, `gap-s` apart. Or one `Switch` that changes how the popup works ("Select multiple" in a `FilterBadge` dropdown).

| | |
| --- | --- |
| Height | `h-height2` (32px) |
| Padding X | `px-xl` |
| Background | `surface` |
| Bottom stroke | none by default; 1px `line` only with `divider` (explicit opt-in) |

## Props

- `PageHeader`: `title`, `onBack`, `backTitle`, `titleAction`, `badges`, `actions`, plus native `<header>` attributes. The title renders as `<h1>`.
- `PanelHeader`: `title`, `subtitle`, `titleId`, `onClose`, `closeLabel` (default "Close"), `action`, `divider`, plus native `<div>` attributes. The title renders as `<h2>`.
- `PopupHeader`: `title`, `actions`, `divider`, plus native `<div>` attributes. The title renders as `<h3>`.

## Rules

- Titles use Title Case ("Portfolio Overview", "Delete Property"); subtitles use sentence case.
- Long titles are cut with an ellipsis on one line; never wrap a header.
- Page header: show the back button only when there is a previous page to go back to.
- Page header: at most 3 action buttons; put the rest behind a "More" icon button.
- No header stroke by default; set `divider` only when it is explicitly specified.
- Use only regular-style icons (2px stroke), except the filled star of an On `FavoriteButton`.
