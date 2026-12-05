// Generates the color tokens from the Figma export in
// src/tokens/colors.tokens.json. Run with `npm run tokens` after replacing
// the JSON with a new export. Never edit the generated files by hand.
//
// Outputs:
//   src/tokens/colors.css        Tailwind @theme (bg-primary, text-on-primary, ...)
//   src/tokens/colors.json       Token list for the Storybook homepage
//   src/tokens/COLOR-NAMES.md    Figma name -> Tailwind name table
//
// Semantic tokens are renamed to short, Tailwind-friendly names by the rule in
// tailwindName() below. Exports that already use the new names pass through
// unchanged, so the rule keeps working once Figma is renamed to match.
import { readFileSync, writeFileSync } from 'node:fs';

const file = (p) => new URL(`../src/tokens/${p}`, import.meta.url);
const data = JSON.parse(readFileSync(file('colors.tokens.json'), 'utf8'));

// ------------------------------------------------------------------ removed

/**
 * Semantic families removed from the design system but still in the Figma
 * export. They are skipped here; delete them in Figma too (see COLOR-NAMES.md).
 */
const REMOVED_FAMILIES = ['brand', 'info'];
const isRemoved = (figma) =>
  REMOVED_FAMILIES.some((f) => figma.startsWith(`cs-${f}-`) || figma.replace(/^on-/, '').match(new RegExp(`^${f}(-|$)`)));

// ------------------------------------------------------------------ naming

/** Figma typos and spellings fixed on the way in. */
const FIXES = { forground: 'foreground', diabled: 'disabled', inuse: 'in-use' };

/** Page-level families get their own words instead of "background"/"border". */
const BASE_FAMILY = { background: 'surface', border: 'line' };

/**
 * Semantic Figma name -> Tailwind color name.
 *
 *   cs-<family>-background-<state>  ->  <family>[-<state>]      bg-primary-hover
 *   cs-<family>-foreground-<state>  ->  on-<family>[-<state>]   text-on-primary
 *   cs-background-<state>           ->  surface[-<state>]       bg-surface-muted
 *   cs-foreground-<state>           ->  on-surface[-<state>]    text-on-surface
 *   cs-border-<state>               ->  line[-<state>]          border-line-strong
 *
 * "default" is dropped, so the plain name is the resting state.
 */
export function tailwindName(figma) {
  if (!figma.startsWith('cs-')) return figma; // already renamed in Figma
  let rest = figma.slice(3);
  for (const [typo, fix] of Object.entries(FIXES)) {
    rest = rest.replace(new RegExp(`(^|-)${typo}(?=-|$)`), `$1${fix}`);
  }
  const state = (s) => (s === 'default' ? '' : `-${s}`);

  const base = rest.match(/^(background|foreground|border)-([\w-]+)$/);
  if (base) {
    const [, part, s] = base;
    if (part === 'foreground') return `on-surface${state(s)}`;
    return `${BASE_FAMILY[part]}${state(s)}`;
  }
  const fam = rest.match(/^([\w-]+?)-(background|foreground)-(\w+)$/);
  if (fam) {
    const [, family, part, s] = fam;
    return `${part === 'foreground' ? 'on-' : ''}${family}${state(s)}`;
  }
  throw new Error(`No naming rule for semantic token "${figma}". Extend tailwindName().`);
}

/** Group shown on the homepage: surface, on-surface, line, or the family (primary, ...). */
function groupOf(name) {
  if (/^on-surface(-|$)/.test(name)) return 'on-surface';
  const family = name.replace(/^on-/, '').match(/^(in-use|ghost-action|[a-z]+)/)[1];
  // accent-muted, danger-muted, ... get their own group next to the solid one.
  return family !== 'surface' && /-muted(-|$)/.test(name) ? `${family}-muted` : family;
}

// ------------------------------------------------------------------ values

const round = (n) => Number(n.toFixed(4));
const nameOf = { primitives: (n) => n, semantic: tailwindName };

function refOf(value) {
  const ref = value.match(/^\{(\w+)\.([\w-]+)\}$/);
  if (!ref) throw new Error(`Unsupported token value: ${value}`);
  return nameOf[ref[1]](ref[2]);
}

function literal(value) {
  const { components, alpha, hex } = value;
  if (alpha === 1 && hex) return hex.toLowerCase();
  const [r, g, b] = components.map((c) => Math.round(c * 255));
  return `rgb(${r} ${g} ${b} / ${round(alpha)})`;
}

function hexOf(value) {
  if (typeof value === 'string') {
    const [, group, name] = value.match(/^\{(\w+)\.([\w-]+)\}$/);
    return hexOf(data[group][name].$value);
  }
  const hex = value.hex.toLowerCase();
  return value.alpha === 1 ? hex : `${hex} ${+(value.alpha * 100).toFixed(1)}%`;
}

// ------------------------------------------------------------------ build

const out = { semantic: [], primitives: [] };
const seen = new Map();
const removed = [];
for (const group of ['primitives', 'semantic']) {
  for (const [figma, token] of Object.entries(data[group])) {
    if (token.$type !== 'color') continue;
    if (group === 'semantic' && isRemoved(figma)) {
      removed.push(figma);
      continue;
    }
    const name = nameOf[group](figma);
    if (seen.has(name)) throw new Error(`"${figma}" and "${seen.get(name)}" both map to "${name}"`);
    seen.set(name, figma);
    const v = token.$value;
    out[group].push({
      name,
      figma,
      css: typeof v === 'string' ? `var(--color-${refOf(v)})` : literal(v),
      ref: typeof v === 'string' ? refOf(v) : null,
      hex: hexOf(v),
      ...(group === 'semantic' && { group: groupOf(name) }),
    });
  }
}

// Semantic colors added in code before they exist in Figma. Each goes right
// after the last token of its family (surface-*, on-surface-*, ...).
const additions = JSON.parse(readFileSync(file('colors.additions.json'), 'utf8'));
for (const [name, primitive] of Object.entries(additions)) {
  if (name.startsWith('$')) continue;
  if (seen.has(name)) {
    throw new Error(`"${name}" is now in the Figma export; delete it from colors.additions.json`);
  }
  if (!data.primitives[primitive]) throw new Error(`Unknown primitive "${primitive}" for "${name}"`);
  seen.set(name, null);
  const family = name.split('-').slice(0, name.startsWith('on-') ? 2 : 1).join('-');
  const isFamily = (t) => t.name === family || t.name.startsWith(`${family}-`);
  const at = out.semantic.findLastIndex(isFamily) + 1 || out.semantic.length;
  out.semantic.splice(at, 0, {
    name,
    figma: null,
    css: `var(--color-${primitive})`,
    ref: primitive,
    hex: hexOf(`{primitives.${primitive}}`),
    group: groupOf(name),
  });
}

// Semantic colors whose value is changed in code before Figma catches up.
const changes = JSON.parse(readFileSync(file('colors.changes.json'), 'utf8'));
const changed = [];
for (const [name, primitive] of Object.entries(changes)) {
  if (name.startsWith('$')) continue;
  const t = out.semantic.find((x) => x.name === name);
  if (!t) throw new Error(`colors.changes.json: no semantic token "${name}"`);
  if (!data.primitives[primitive]) throw new Error(`Unknown primitive "${primitive}" for "${name}"`);
  if (t.ref === primitive) {
    throw new Error(`"${name}" is already ${primitive} in the Figma export; delete it from colors.changes.json`);
  }
  changed.push({ name, figma: t.figma, from: t.ref ?? t.hex, to: primitive });
  Object.assign(t, { css: `var(--color-${primitive})`, ref: primitive, hex: hexOf(`{primitives.${primitive}}`) });
}

const block = (list) => list.map((t) => `  --color-${t.name}: ${t.css};`).join('\n');

writeFileSync(
  file('colors.css'),
  `/*
 * GENERATED by scripts/build-tokens.mjs from colors.tokens.json (Figma export).
 * Do not edit by hand: update the JSON and run \`npm run tokens\`.
 *
 * Use semantic tokens in components: bg-primary, hover:bg-primary-hover,
 * text-on-primary, bg-surface, text-on-surface-muted, border-line.
 * Primitives (cs-blue-050, alpha-10, ...) exist for the semantic layer and
 * for data visualisation only.
 */

@theme static {
  /* Remove Tailwind's built-in palette so only sRE colors exist. */
  --color-*: initial;
  --color-transparent: transparent;
  --color-current: currentColor;

  /* primitives */
${block(out.primitives)}

  /* semantic */
${block(out.semantic)}
}
`,
);

writeFileSync(
  file('colors.json'),
  JSON.stringify(
    {
      $comment: 'GENERATED by scripts/build-tokens.mjs. Do not edit by hand.',
      semantic: out.semantic.map(({ css, ...t }) => t),
      primitives: out.primitives.map(({ css, ref, figma, ...t }) => t),
    },
    null,
    2,
  ) + '\n',
);

const fromFigma = out.semantic.filter((t) => t.figma);
const added = out.semantic.filter((t) => !t.figma);
const pending = fromFigma.filter((t) => t.name !== t.figma);
const rows = out.semantic
  .map((t) => {
    const prop = t.name.startsWith('on-') ? 'text' : t.group === 'line' ? 'border' : 'bg';
    return `| ${t.figma ? `\`${t.figma}\`` : '_add in Figma_'} | \`${t.name}\` | \`${prop}-${t.name}\` | \`${t.ref ?? t.hex}\` |`;
  })
  .join('\n');

writeFileSync(
  file('COLOR-NAMES.md'),
  `<!-- GENERATED by scripts/build-tokens.mjs. Do not edit by hand. -->
# Color token names

Semantic color tokens use short, Tailwind-friendly names. The rule:

| Figma name | Tailwind name | Example |
| --- | --- | --- |
| \`cs-<family>-background-<state>\` | \`<family>-<state>\` | \`bg-primary\`, \`hover:bg-primary-hover\` |
| \`cs-<family>-foreground-<state>\` | \`on-<family>-<state>\` | \`text-on-primary\`, \`disabled:text-on-primary-disabled\` |
| \`cs-background-<state>\` | \`surface-<state>\` | \`bg-surface\`, \`bg-surface-muted\` |
| \`cs-foreground-<state>\` | \`on-surface-<state>\` | \`text-on-surface\`, \`text-on-surface-muted\` |
| \`cs-border-<state>\` | \`line-<state>\` | \`border-line\`, \`border-line-strong\`, \`outline-line-accent\` |

- \`default\` is dropped: the plain name is the resting state. Other states are \`-hover\`, \`-pressed\`, \`-disabled\`.
- \`on-X\` is the text and icon color to use on top of \`X\`.
- The \`cs-\` prefix is dropped. Figma typos are fixed: \`forground\` → \`foreground\`, \`diabled\` → \`disabled\`, \`inuse\` → \`in-use\`.
- Primitives are unchanged (\`cs-blue-050\`, \`alpha-10\`). They are for the semantic layer and charts only.

## Keeping Figma in sync

Rename each Figma variable in the first column to the name in the second column.
The generator accepts both names, so exports before and after the rename produce the same CSS.
${pending.length ? `\n**${pending.length} of ${fromFigma.length} semantic tokens from Figma still use the old Figma name.**\n` : `\nAll ${fromFigma.length} semantic tokens from Figma already use the new names.\n`}
${added.length ? `## Added in code\n\nThese are not in Figma yet (\`src/tokens/colors.additions.json\`). Create them in Figma with exactly these names and values:\n\n${added.map((t) => `- \`${t.name}\` = \`${t.ref}\``).join('\n')}\n\n` : ''}${changed.length ? `## Changed in code\n\nThese have a new value in code (\`src/tokens/colors.changes.json\`). Change them in Figma to match:\n\n| Figma name | Tailwind name | Figma value | New value |\n| --- | --- | --- | --- |\n${changed.map((c) => `| \`${c.figma}\` | \`${c.name}\` | \`${c.from}\` | \`${c.to}\` |`).join('\n')}\n\n` : ''}${removed.length ? `## Removed\n\nThese are still in the Figma export but no longer part of the design system. Delete them in Figma:\n\n${removed.map((f) => `- \`${f}\``).join('\n')}\n\n` : ''}## Mapping\n\n| Figma name (export) | Tailwind name | Class | Value |
| --- | --- | --- | --- |
${rows}
`,
);

console.log(`Wrote colors.css, colors.json, COLOR-NAMES.md (${out.semantic.length} semantic, ${out.primitives.length} primitives)`);
