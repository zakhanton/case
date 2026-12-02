# sRE Design System

Design system for a real estate asset management and reporting platform, plus portal pages built with it.

**Stack:** React, TypeScript, Vite, Tailwind CSS v4, Storybook.

## Getting started

```bash
npm install
npm run storybook   # component docs at http://localhost:6006
npm run dev         # portal app
```

## Structure

```
src/
  tokens/               # tokens.css entry; colors.tokens.json (Figma export) -> colors.css, COLOR-NAMES.md
  styles/index.css      # global CSS entry
  components/<Name>/    # code, stories, spec per component
  docs/                 # Storybook docs pages
  pages/                # portal pages (coming)
```

See [CLAUDE.md](./CLAUDE.md) for the rules every change follows.
