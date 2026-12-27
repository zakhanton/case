# Icon

Shows one icon from the sRE icon set (1,900+ icons, 24px grid). Icons take the text color of their parent, so color them with text tokens.

## When to Use

- Next to text to make it faster to recognize, or inside a component that has an icon slot.
- Use an `IconButton` instead when it can be clicked. Not as decoration without a meaning.

## Usage

```tsx
import { Icon } from '../components';

<Icon name="search" />                                // regular weight, 16px, decorative
<Icon name="bell" size={20} className="text-on-surface-muted" />
<Icon name="trash" label="Delete asset" />            // icon is the only content
```

Find names on the homepage's **Icons** tab (it shows the regular style first): search, then click an icon to copy its name. `name` is typed, so the editor autocompletes and rejects unknown names.

## Sizes

| Size        | Class    | Use for                                       |
| ----------- | -------- | --------------------------------------------- |
| `12`        | `size-3` | Inside small badges and dense table cells.    |
| `16` (default) | `size-height1` | Next to body text, in buttons, inputs, menus. |
| `20`        | `size-height1-25` | Navigation, toolbars, large buttons.          |
| `24`        | `size-height1-5` | Empty states, feature tiles. The native grid. |
| `32`        | `size-height2` | Illustrative use only.                        |

## Styles

Names end with the style. **Regular is the default style:** use the name without a suffix (`home`, `search`, `3d-box`) unless a screen calls for another style, and use one style per screen.

| Suffix              | Look                                                       |
| ------------------- | ---------------------------------------------------------- |
| _(none)_            | Regular outline. **The default for UI.**                   |
| `-light`            | Thin outline, for large sizes or quiet decoration.         |
| `-fill`             | Solid. Selected or active state of the matching outline.   |
| `-duotone`, `-duotone-line` | Outline with a 25% tint of the same color inside.  |
| `-broken-line`      | Outline with an open stroke.                               |

## Color

Every stroke and fill is `currentColor`; the duotone layer is the same color at lower opacity. Set color with a text token on the icon or its parent: `text-on-surface`, `text-on-surface-muted`, `text-on-surface-accent`, `text-on-surface-danger`, `text-on-primary`. White cut-outs inside solid icons use `surface`. Never pass a hex color.

The exceptions are the product logos: `logo` (the mark) and `logo-full` (mark and name, a wide icon: `size` sets its height, the width follows). They keep their brand colors and ignore the text color. The `Navigation` header uses `logo-full` expanded and `logo` collapsed. `logo-mono` is the one-color version: it takes the text color like any icon (`text-on-surface-muted` for the grey logo).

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
