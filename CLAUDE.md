# CLAUDE.md

Rules for anyone (human or Claude) working in this repository. This repo is the single source of truth for the sRE design system and the portal pages built with it.

## Design rules

1. **Only design tokens.** Every color, font, radius and shadow comes from `src/tokens/tokens.css`, used through the Tailwind utilities it generates (`bg-primary`, `text-fg-muted`, `border-border`).
2. **Never hardcode colors or sizes.** No hex/rgb values, no arbitrary Tailwind values like `bg-[#123456]`, `p-[13px]` or `w-[250px]`, no inline `style` for visual values. If a value is missing, add a token first.
3. **Spacing is Tailwind's default 4px scale** (`--spacing: 0.25rem`). Token names match class names: `space-4` = `p-4` = 16px. Do not invent a custom spacing scale.
4. **Only library components in pages.** Pages under `src/pages` compose components from `src/components`. If a page needs something new, add it to the library (code, story, spec) first, then use it.

## Component structure

Each component lives in its own folder:

```
src/components/Button/
  Button.tsx          # implementation
  Button.stories.tsx  # Storybook stories: every variant, size and state
  Button.spec.md      # usage, variants, sizes, states, rules
  index.ts            # re-export
```

Export every component from `src/components/index.ts`.

## Keep specs and code in sync

- A `*.spec.md` file and its component change **in the same commit**. If you change props, variants, sizes or states in code, update the spec; if the spec changes, update the code and stories.
- Stories cover every variant and state listed in the spec.

## Commands

- `npm run storybook`: local Storybook at http://localhost:6006
- `npm run build-storybook`: static Storybook in `storybook-static/`
- `npm run dev`: portal app
- `npm run typecheck`: TypeScript check

Storybook deploys to GitHub Pages on every push to `main` (`.github/workflows/storybook.yml`).
