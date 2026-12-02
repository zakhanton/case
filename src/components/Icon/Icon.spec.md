# Icon

Shows one icon from the sRE icon set (1,900+ icons, 24px grid). Icons take the text color of their parent, so color them with text tokens.

## Usage

```tsx
import { Icon } from '../components';

<Icon name="search-light" />                          // 16px, decorative
<Icon name="bell-light" size={20} className="text-on-surface-muted" />
<Icon name="trash-light" label="Delete asset" />      // icon is the only content
```

Find names on the homepage's **Icons** tab: search, then click an icon to copy its name. `name` is typed, so the editor autocompletes and rejects unknown names.

## Sizes

| Size        | Class    | Use for                                       |
| ----------- | -------- | --------------------------------------------- |
| `12`        | `size-3` | Inside small badges and dense table cells.    |
| `16` (default) | `size-4` | Next to body text, in buttons, inputs, menus. |
| `20`        | `size-5` | Navigation, toolbars, large buttons.          |
| `24`        | `size-6` | Empty states, feature tiles. The native grid. |
| `32`        | `size-8` | Illustrative use only.                        |

## Styles

Names end with the style. Use one style per screen where you can.

| Suffix              | Look                                                       |
| ------------------- | ---------------------------------------------------------- |
| `-light`            | Thin outline. The default choice for UI.                   |
| _(none)_, `-line`   | Regular outline.                                           |
| `-fill`             | Solid. Selected or active state of the matching outline.   |
| `-duotone`, `-duotone-line` | Outline with a 25% tint of the same color inside.  |
| `-broken-line`      | Outline with an open stroke.                               |

## Color

Every stroke and fill is `currentColor`; the duotone layer is the same color at lower opacity. Set color with a text token on the icon or its parent: `text-on-surface`, `text-on-surface-muted`, `text-on-surface-accent`, `text-on-surface-danger`, `text-on-primary`. White cut-outs inside solid icons use `surface`. Never pass a hex color.

## Props

| Prop        | Type        | Default | Notes                                                        |
| ----------- | ----------- | ------- | ------------------------------------------------------------ |
| `name`      | `IconName`  |         | Required.                                                    |
| `size`      | `12 \| 16 \| 20 \| 24 \| 32` | `16` | Pixel size.                                       |
| `label`     | `string`    |         | Accessible name. Without it the icon is `aria-hidden`.       |
| `className` | `string`    |         | For color tokens and layout, not size.                       |

Plus any `<svg>` attribute.

## Rules

- Decorative icons next to a text label get no `label`; icons that stand alone do.
- Size with `size`, not with `w-*`/`h-*` classes.
- The set lives in `src/icons/svg` (the original export). To add or replace icons, drop SVGs there and run `npm run icons`; never edit `icons.generated.ts`.
