# Avatar

A person: their photo, their initials when there is no photo, or a person icon when there is no name either. Use it for tenants, owners, property managers and other users in items, headers and tables.

## When to Use

- Next to a person's name, or alone where space is tight and the name is in a tooltip or label.
- Use `Image` instead for assets, units and any picture that is not a person.

## Sizes

| `size` | Box | Initials | Icon | Use |
| --- | --- | --- | --- | --- |
| `xs` | `height1-25` (20px) | `text-caption` | 12px | `single` items, next to XS buttons and badges, inline in text |
| `s` | `height1-5` (24px) | `text-body-s`, medium | 16px | Next to S buttons and inputs, compact tables |
| `m` (default) | `height2` (32px) | `text-body-m`, medium | 20px | `double` and `multiline` items, panel headers |

## Content

The avatar shows the first of these it has:

1. **Photo** (`src`): cropped to fill the circle. If it fails to load, the avatar falls back to the initials.
2. **Initials** (`name`): up to two letters, the first letters of the first and last word ("Maria Lopez" → "ML", "Harbor" → "H").
3. **Icon**: the regular `user` icon, when there is neither a photo nor a name.

## Look

| | |
| --- | --- |
| Shape | Circle, `rounded-full` |
| Background | `accent-muted` |
| Initials and icon | `on-accent-muted` |

## Props

- `name`: full name. Gives the initials and the accessible name (`role="img"`, `aria-label`). Without a name the avatar is decorative (hidden from screen readers).
- `src`: photo URL.
- `size`: `xs`, `s` or `m` (default).
- Native `<span>` attributes.

## Rules

- In an `Item`, put the avatar in `ItemMedia variant="avatar"`: `xs` in `single` items, `m` in `double` and `multiline` items.
- Always pass the person's full name, even with a photo, so screen readers announce it and the initials can stand in for a missing photo.
- The avatar is static. To make it clickable, put it in a clickable item or button; never add your own click handler.
- Use only regular-style icons.
