# CLAUDE.md

Rules for anyone (human or Claude) working in this repository. This repo is the single source of truth for the sRE design system and the portal pages built with it.

## Design rules

1. **Only design tokens.** Every color, font, radius and shadow comes from `src/tokens/`, used through the Tailwind utilities it generates (`bg-cs-primary-background-default`, `text-cs-foreground-muted`, `border-cs-border-default`).
   - **Use semantic color tokens in components** (`cs-background-*`, `cs-foreground-*`, `cs-border-*`, `cs-primary-*`, `cs-danger-*`, ...). Primitives (`cs-blue-050`, `alpha-10`) are for the semantic layer and for charts only.
   - Color token names match the Figma variable names exactly, including the `cs-` prefix, so design and code never drift.
2. **Never hardcode colors or sizes.** No hex/rgb values, no arbitrary Tailwind values like `bg-[#123456]`, `p-[13px]` or `w-[250px]`, no inline `style` for visual values. If a value is missing, add a token first.
3. **Spacing is Tailwind's default 4px scale** (`--spacing: 0.25rem`). Token names match class names: `space-4` = `p-4` = 16px. Do not invent a custom spacing scale.
4. **Only library components in pages.** Pages under `src/pages` compose components from `src/components`. If a page needs something new, add it to the library (code, story, spec) first, then use it.

## Colors pipeline

- `src/tokens/colors.tokens.json` is the Figma variables export and the source of truth for color.
- `npm run tokens` regenerates `src/tokens/colors.css` from it. Never edit `colors.css` by hand.
- To change a color: re-export from Figma, replace the JSON, run `npm run tokens`, commit both files.

## Component structure

Each component lives in its own folder:

```
src/components/Button/
  Button.tsx          # implementation
  Button.stories.tsx  # Storybook stories: every variant, size and state
  Button.spec.md      # usage, variants, sizes, states, rules
  index.ts            # re-export
```

Each component gets its own Storybook page (`Components/<Name>/Docs`) showing the playground, props, the spec and every story. To put the spec on that page, the stories file imports it:

```ts
import { specDescription } from '../../docs/spec';
import spec from './Button.spec.md?raw';
// in meta:
parameters: { docs: { description: { component: specDescription(spec) } } },
```

The Storybook homepage (`src/docs/Introduction.mdx`, the Introduction page) lists color, spacing and text tokens and searches components. It reads tokens from `src/tokens` and components from their `*.spec.md` files, so it updates itself; edit `src/docs/home/` only to change its layout or add a token category.

Export every component from `src/components/index.ts`.

## Keep specs and code in sync

- A `*.spec.md` file and its component change **in the same commit**. If you change props, variants, sizes or states in code, update the spec; if the spec changes, update the code and stories.
- Stories cover every variant and state listed in the spec.

## Commands

- `npm run tokens`: regenerate `colors.css` from the Figma export
- `npm run storybook`: local Storybook at http://localhost:6006
- `npm run build-storybook`: static Storybook in `storybook-static/`
- `npm run dev`: portal app
- `npm run typecheck`: TypeScript check
- `npm run artifact`: build the homepage as one HTML file (`artifact/homepage.html`, not committed) for the Claude artifact

## Homepage artifact (for comments)

The homepage is also published as a Claude artifact so Anton can leave comments on it. It is generated output, never edited directly: turn each comment into a change in the repo (PR), then run `npm run artifact` on the updated `main` and republish `artifact/homepage.html` to the same artifact URL.

Storybook deploys to GitHub Pages on every push to `main` (`.github/workflows/storybook.yml`).
