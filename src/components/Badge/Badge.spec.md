# Badge

A short label for a status, category or count, with optional leading and trailing icons. Also used as a counter.

## When to Use

- A status or category (Leased, Overdue), a count, or a small value people can click to change or open.
- Use a `Button` instead for an action on the page or a form, `FilterBadge` for a filter in the page header, and an `Alert` when the status needs an explanation.

## Variants

Each variant is a semantic color set: background `X`, text and icons `on-X`. Surface colors (`surface`, `on-surface`) are not used, since they are for non-interactive components.

There are two kinds of badges:

- **Status badges** show a state (Leased, Expiring, Overdue). They use only the `-muted` sets: `accent-muted`, `success-muted`, `warning-muted`, `danger-muted`, `discovery-muted`, `in-use-muted`. They are static by default. A neutral state that needs no attention (Draft, Paused) is a `secondary` badge with `interactive={false}`: no `-muted` set is neutral.
- **Action badges** do something when clicked, more like a small button. They use the contrasting sets: `primary`, `secondary`, `outline`, `ghost`, `ghost-action`, `accent`, `success`, `warning`, `danger`, `discovery`, `in-use`. They are interactive by default.

| Variant | Tokens |
| --- | --- |
| `primary` (default) | `primary-*`, `on-primary-*` |
| `secondary` | `secondary-*`, `on-secondary-*` (also every counter) |
| `outline` | `outline-*`, `on-outline-*`, border `line` (`line-disabled` when disabled) |
| `ghost` | `ghost-*`, `on-ghost-*` |
| `ghost-action` | `ghost-action-*`, `on-ghost-action-*`: the ghost background with link-colored text (`cs-blue-050`, `cs-blue-060` on hover and pressed). For links and actions outside tables. |
| `accent`, `accent-muted` | `accent-*`, `on-accent-*`, `accent-muted-*`, `on-accent-muted-*` |
| `success`, `success-muted` | `success-*`, `on-success-*`, `success-muted-*`, `on-success-muted-*` |
| `warning`, `warning-muted` | `warning-*`, `on-warning-*`, `warning-muted-*`, `on-warning-muted-*` |
| `danger`, `danger-muted` | `danger-*`, `on-danger-*`, `danger-muted-*`, `on-danger-muted-*` |
| `discovery`, `discovery-muted` | `discovery-*`, `on-discovery-*`, `discovery-muted-*`, `on-discovery-muted-*` |
| `in-use`, `in-use-muted` | `in-use-*`, `on-in-use-*`, `in-use-muted-*`, `on-in-use-muted-*` |

## Sizes

| Size | Height | Padding X | Label | Icons |
| --- | --- | --- | --- | --- |
| `xxs` | `h-height1` (16px) | `px-s` (4px) | `text-body-s font-medium` (Body S medium, 12/16) | 12px |
| `xs` | `h-height1-25` (20px) | `px-m` (6px) | `text-body-s font-medium` (Body S medium, 12/16) | 12px |
| `s` (default) | `h-height1-5` (24px) | `px-l` (8px) | `text-body-m` (Body M regular, 14/20) | 16px |

Use `xxs` inside size `s` buttons (counters) and other tight 24px rows, where `xs` leaves only 2px around it. Icons and label are `gap-s` (4px) apart. Corners are always fully rounded (`rounded-full`).

## Counter

`counter` turns the badge into a counter: the label is the number, and the colors are always the default `secondary` set (`bg-secondary`, `text-on-secondary`), with no hover or pressed state. Set `interactive` (and `onClick`) only for a counter that does something when clicked; it then gets the secondary hover, pressed and disabled states.

## States

- **Default:** `bg-X` / `text-on-X`.
- **Hover / pressed:** `bg-X-hover` / `bg-X-pressed` with matching `text-on-X-hover` / `text-on-X-pressed`. Action badges are interactive by default; status badges and counters are static. `interactive` overrides the default either way.
- **Focus:** 2px `line-accent` outline, offset 2px, keyboard only (`focus-visible`), when the badge is a button.
- **Disabled:** `bg-X-disabled` / `text-on-X-disabled` for `primary`, `secondary`, `outline`, `ghost` and `ghost-action`. The other sets have no disabled tokens, so they use `secondary-disabled` / `on-secondary-disabled`.

## Props

`label`, `variant`, `size`, `leadingIcon`, `trailingIcon` (icon names, rendered with `<Icon>`), `counter`, `interactive`, `disabled`, `onClick`. With `onClick` the badge renders as a `<button>`, otherwise as a `<span>`.

## Rules

- Keep labels to one or two words. Counters show a number; cap long ones as `99+`.
- In table cells, a badge that does something (open a tenant, view a lease) is a size `s` `ghost`, never `ghost-action`. Outside tables, use `ghost-action` when the text should read as a link.
- Status badges (success, warning, danger and the like) use only `-muted` sets, neutral ones a static `secondary`. The other contrasting sets are only for action badges.
- Color icons only through the variant; never set their color separately.
