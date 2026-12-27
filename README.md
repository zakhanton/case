# sRE Design System

Design system for a real estate asset management and reporting platform, plus portal pages built with it.

**Stack:** React, TypeScript, Vite, Tailwind CSS v4, Storybook.

## Getting started

```bash
npm install
npm run storybook   # component docs at http://localhost:6006
npm run dev         # portal app
npm run lint:ui     # check the code against the design rules
```

## Structure

```
src/
  tokens/               # tokens.css entry; colors.tokens.json (Figma export) -> colors.css, COLOR-NAMES.md
  styles/index.css      # global CSS entry
  components/<Name>/    # code, stories, spec per component
  templates/<Name>/     # page layouts built from components
  pages/<Name>/         # portal pages and flows built from templates and components
  docs/                 # Storybook docs pages; guidelines/ has the design guidelines
```

See [CLAUDE.md](./CLAUDE.md) for the rules every change follows.
