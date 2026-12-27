# CLAUDE.md

Rules for anyone (human or Claude) working in this repository. This repo is the single source of truth for the sRE design system and the portal pages built with it.

## Design rules

1. **Only design tokens.** Every color, text style, radius and shadow comes from `src/tokens/`, used through the Tailwind utilities it generates (`bg-primary`, `text-on-surface-muted`, `border-line`).
   - **Use semantic color tokens in components**: `X` is a background (`bg-primary`, `bg-surface`), `on-X` is the text/icon color on it (`text-on-primary`, `text-on-surface`), `line-*` is for borders (`border-line`, `outline-line-accent`). States are suffixes: `-hover`, `-pressed`, `-disabled`. Primitives (`cs-blue-050`, `alpha-10`) are for the semantic layer and for charts only.
   - Semantic names come from the Figma names by one rule in `scripts/build-tokens.mjs`; `src/tokens/COLOR-NAMES.md` (generated) lists every Figma name with its Tailwind name. Figma variables are renamed to the Tailwind names so design and code never drift; the generator accepts both while that happens.
2. **Never hardcode colors or sizes.** No hex/rgb values, no arbitrary Tailwind values like `bg-[#123456]`, `p-[13px]` or `w-[250px]`, no inline `style` for visual values. If a value is missing, add a token first.
3. **Use semantic sizes.** `src/tokens/sizes.json` defines spacing (`xs` … `xxxl`, shared by padding, margin and gap: `p-m`, `gap-xl`), heights (`h-height2`, `size-height1`) and widths (`w-width23`). Use them in components. The primitive 4px scale (`--spacing: 0.25rem`, `p-4` = 16px) stays underneath for layout the semantic sizes don't cover; never arbitrary values. Breakpoints, radius and shadow are primitives in `src/tokens/tokens.css`.
4. **Capitalization: Title Case for button text, titles and field labels, sentence case for everything else** ("Save Changes", "Portfolio Overview", "Lease Start Date", but "Changes saved"), in components, stories, specs and pages. Full rules: `src/docs/guidelines/capitalization.md` (shown on the homepage, Text Styles tab).
5. **Only library components in pages.** Pages under `src/pages/<Name>/` (same files as a component: code, stories, spec, index; one folder per flow) compose components from `src/components` and templates from `src/templates`, and have their own Storybook section (`Pages/<Name>`) and sidebar section in the artifact. If a page needs something new, add it to the library (code, story, spec) first, then use it.
6. **Templates are page layouts.** `src/templates/<Name>/` (same files as a component: code, stories, spec, index) composes library components into a page layout (`AppShell`). Templates use only library components, have their own Storybook section (`Templates/<Name>`) and sidebar section in the artifact, and are exported from `src/templates/index.ts`. While content loads, templates show `Skeleton`s shaped like it.
7. **Narrow screens rearrange, never hide.** Layouts measure their own width (container queries, `cq-*` variants, or `useNarrowerThan` in `src/lib/shellLayout.ts`), not the window, against the breakpoint tokens. Below `lg` the `AppShell` menu becomes a drawer behind a menu button in the page header; below `sm` headers and toolbars stack. Templates get `Mobile` stories in a `deviceFrame('phone')` (`src/docs/deviceFrame.tsx`).

## Guidelines and review

- `src/docs/guidelines/` has the rules that span components: `choosing-components.md`, `error-messages.md`, `dates.md`, `dos-and-donts.md`, `capitalization.md` and `ui-review.md` (review checklist). Read `choosing-components.md` before building a page. They are shown on the homepage (Guidelines tab; capitalization on the Text Styles tab).
- `npm run lint:ui` checks the rules a script can decide (`scripts/lint-ui.mjs`); it runs on every pull request. Fix the code rather than the check. A deliberate exception gets a comment on the line above: `// lint-ui-ignore <rule>: <reason>`.
- The `ui-review` agent (`.claude/agents/ui-review.md`) reviews a screen, branch or pull request against the guidelines and specs. Run it on new screens and flows before publishing.
- When a review question gets an answer, write it into the guideline or spec in the same change. Specs hold the rules of one component, guidelines the rules between components; never state a rule in both.

## Colors pipeline

- `src/tokens/colors.tokens.json` is the Figma variables export and the source of truth for color.
- `npm run tokens` regenerates `src/tokens/colors.css`, `colors.json` (homepage data) and `COLOR-NAMES.md` from it. Never edit those by hand.
- To change a color: re-export from Figma, replace the JSON, run `npm run tokens`, commit the JSON and the generated files.
- A semantic color needed before it exists in Figma goes in `src/tokens/colors.additions.json` (name → primitive). Once it is added in Figma and re-exported, delete it there; `npm run tokens` fails while a name is in both.
- A semantic color whose value changes before Figma is updated goes in `src/tokens/colors.changes.json` (name → new primitive). Once Figma matches, delete it there; `npm run tokens` fails when the export already has that value.

## Text styles

- `src/tokens/typography.json` is the source of truth for type: 12 styles (`text-h1` … `text-h5`, `text-body-l`, `text-body-m`, `text-body-s`, `text-caps`, `text-caption`, and `text-code-m`, `text-code-s` for the `ExpressionEditor` only), each with size/line height, allowed weights and use. `npm run tokens` generates `typography.css` from it; never edit that by hand.
- Each class sets size, line height and the default weight. Add `font-*` only for a weight the style allows. Tailwind's `text-xs` … `text-9xl` are removed.
- One font, Noto Sans, in components, templates and pages. The one exception is the code inside the `ExpressionEditor`: `text-code-m` and `text-code-s` (Noto Sans Mono) are used there and nowhere else. References in items, settings and tables are Noto Sans. `font-mono` is only for class and token names on the documentation pages (`src/docs`).

## Icons pipeline

- `src/icons/svg/` is the original icon export (Free Icon Pack, 1800+ icons, 24px grid) and the source of truth for icons.
- `npm run icons` regenerates `src/components/Icon/icons.generated.ts` from it: kebab-case names, colors turned into `currentColor`, duplicates dropped. Never edit the generated file by hand.
- The product logos keep their own colors: `logo` (mark, `src/icons/svg/Logo.svg`) and `logo-full` (mark and name, `Logo_full.svg`, wide: `size` is its height). They are the only icons that do. The one-color mark `logo-mono` takes the text color like any icon.
- Use icons only through `<Icon name="..." />` (16px by default). Color them with text tokens, never hex.
- Use the regular style (2px stroke, `#33363F` in the source SVG) everywhere, stories and examples included. Never mix icon styles; the only exceptions are the filled star of an On `FavoriteButton` and the filled pin (`pined-fill`) of a pinned `ItemPin`. A missing suffix does not guarantee regular: some unsuffixed source icons are light or filled (`map` is light, use `map-1`; `add` is filled, use `add-round`), so check the SVG.

## Component structure

Each component lives in its own folder:

```
src/components/Button/
  Button.tsx          # implementation
  Button.stories.tsx  # Storybook stories: every variant, size and state
  Button.spec.md      # usage, variants, sizes, states, rules
  index.ts            # re-export
```

Every spec has a `## When to Use` section (what it is for, and what to use instead) and a `## Rules` section.

Each component gets its own Storybook page (`Components/<Name>/Docs`) showing the playground, props, the spec and every story. To put the spec on that page, the stories file imports it:

```ts
import { specDescription } from '../../docs/spec';
import spec from './Button.spec.md?raw';
// in meta:
parameters: { docs: { description: { component: specDescription(spec) } } },
```

The Storybook homepage (`src/docs/Home.mdx`, the Home page) has tabs for colors, sizes, text styles (with the capitalization rules from `src/docs/guidelines/`), components (search), templates (search), pages (search), guidelines and icons (search, click to copy a name). It reads tokens from `src/tokens` and components, templates and pages from their `*.spec.md` files, so it updates itself; edit `src/docs/home/` only to change its layout or add a token category.

Export every component from `src/components/index.ts`.

## Keep specs and code in sync

- A `*.spec.md` file and its component change **in the same commit**. If you change props, variants, sizes or states in code, update the spec; if the spec changes, update the code and stories.
- Stories cover every variant and state listed in the spec.

## Commands

- `npm run tokens`: regenerate `colors.css`, `colors.json`, `COLOR-NAMES.md` from the Figma export, `typography.css` from `typography.json`, and `sizes.css` from `sizes.json`
- `npm run icons`: regenerate the icon set from `src/icons/svg`
- `npm run storybook`: local Storybook at http://localhost:6006
- `npm run build-storybook`: static Storybook in `storybook-static/`
- `npm run dev`: portal app
- `npm run typecheck`: TypeScript check
- `npm run lint:ui`: check the code against the design rules (add `-- <path>` for some files only)
- `npm run artifact`: build the homepage and a page per component as one HTML file (`artifact/homepage.html`, not committed) for the Claude artifact

## Homepage artifact (for comments)

The homepage is also published as a Claude artifact so Anton can review drafts and leave comments before they reach Storybook. Besides the homepage it has a page per component, template and portal page, laid out like its Storybook docs page (playground with controls, props, spec, every story) and built from the same `*.stories.tsx` and `*.spec.md` files (`src/docs/artifact/`), so a new one needs no extra work to appear there. It is generated output, never edited directly: turn each comment into a change in the repo (PR), then run `npm run artifact` on the updated `main` and republish `artifact/homepage.html` to the same artifact URL.

Storybook deploys to GitHub Pages on every push to `main` (`.github/workflows/storybook.yml`).
