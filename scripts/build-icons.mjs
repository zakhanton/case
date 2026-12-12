// Generates the icon set from the SVG export in src/icons/svg/.
// Run with `npm run icons` after adding or replacing SVGs there.
// Never edit the generated file by hand.
//
// Output:
//   src/components/Icon/icons.generated.ts   name -> SVG body, IconName type
//
// What it does to each SVG:
//   - names it in kebab-case from its file name ("Credit card_light" -> credit-card-light)
//   - drops identical duplicates and the white 24x24 background some exports carry
//   - turns every drawing color into currentColor, so icons take the text color
//     token of their parent (text-on-surface, text-primary, ...). The light
//     duotone layer keeps its opacity, so it renders as a tint of the same color.
//     White cut-out details use the surface color token (var(--color-surface)).
//   - except the color product logo (Logo.svg -> logo) and logo with name (Logo_full.svg -> logo-full):
//     they keep their brand colors. The one-color mark (Logo_mono.svg -> logo-mono) takes the text color.
//   - prefixes mask/def ids with the icon name so icons never clash on a page
//   - rounds coordinates to 2 decimals and strips whitespace to keep it small
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const SRC = new URL('../src/icons/svg/', import.meta.url);
const OUT = new URL('../src/components/Icon/icons.generated.ts', import.meta.url);

/** Colors used for strokes and fills in the export. All become currentColor. */
const INK = ['#222222', '#33363F', '#2A4157', '#273B4A', '#7E869E', 'black'];
/** Light secondary color used without opacity; becomes a 30% tint. */
const TINT = '#CCD2E3';

const kebab = (file) =>
  file
    .replace(/\.svg$/i, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

/** The color product logos keep their brand colors; every other icon (logo-mono too) takes the text color. */
const isLogo = (name) => name === 'logo' || name === 'logo-full';

const round = (s) => s.replace(/-?\d*\.\d+/g, (n) => String(+(+n).toFixed(2)));

function convert(name, svg) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24';
  let body = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');

  // Full-size white background rect some icons were exported with.
  body = body.replace(/<rect width="24" height="24"( transform="[^"]*")? fill="white"\/>/g, '');

  // Colors outside masks become currentColor; masks keep their black/white.
  const parts = body.split(/(<mask[\s\S]*?<\/mask>)/);
  body = parts
    .map((part) => {
      if (part.startsWith('<mask') || isLogo(name)) return part;
      for (const c of INK) part = part.replaceAll(`="${c}"`, '="currentColor"');
      return part
        .replaceAll(`stroke="${TINT}"`, 'stroke="currentColor" stroke-opacity="0.3"')
        .replaceAll(`fill="${TINT}"`, 'fill="currentColor" fill-opacity="0.3"')
        // White cut-outs (an arrow on a filled circle) take the surface color.
        .replace(/(fill|stroke)="white"/g, '$1="var(--color-surface)"');
    })
    .join('');

  // Unique ids per icon.
  const ids = [...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  ids.forEach((id, i) => {
    const next = `${name}-${i}`;
    body = body
      .replaceAll(`id="${id}"`, `id="${next}"`)
      .replaceAll(`url(#${id})`, `url(#${next})`)
      .replaceAll(`href="#${id}"`, `href="#${next}"`);
  });
  body = body.replaceAll('xlink:href=', 'href=');

  body = body
    .replace(/\b(d|points)="([^"]+)"/g, (_, a, v) => `${a}="${round(v)}"`)
    .replace(/\b(x|y|cx|cy|r|rx|ry|width|height|x1|y1|x2|y2|stroke-width)="(-?\d*\.\d+)"/g, (_, a, v) => `${a}="${round(v)}"`)
    .replace(/>\s+</g, '><')
    .trim();

  return { viewBox, body };
}

const files = readdirSync(SRC).filter((f) => f.toLowerCase().endsWith('.svg')).sort();
const icons = new Map();
const seen = new Map();
let duplicates = 0;

for (const file of files) {
  const base = kebab(file);
  const { viewBox, body } = convert(base, readFileSync(new URL(encodeURIComponent(file), SRC), 'utf8'));
  // Same drawing under two file names: keep the first.
  const key = `${viewBox}|${body.replaceAll(base, '')}`;
  if (seen.has(key)) {
    duplicates++;
    continue;
  }
  seen.set(key, base);
  let name = base;
  for (let n = 2; icons.has(name); n++) name = `${base}-v${n}`;
  if (name !== base) {
    // Re-prefix ids with the final name.
    icons.set(name, { viewBox, body: body.replaceAll(`"${base}-`, `"${name}-`).replaceAll(`#${base}-`, `#${name}-`) });
  } else {
    icons.set(name, { viewBox, body });
  }
}

const leftover = [...icons].filter(([n, i]) => !isLogo(n) && /="(white|#[0-9A-Fa-f]{6})"/.test(i.body.replace(/<mask[\s\S]*?<\/mask>/g, '')));
if (leftover.length) console.warn(`Icons with fixed colors left: ${leftover.map(([n]) => n).join(', ')}`);

const names = [...icons.keys()].sort();
const entries = names.map((n) => {
  const { viewBox, body } = icons.get(n);
  return viewBox === '0 0 24 24' ? `${JSON.stringify(n)}:${JSON.stringify(body)}` : `${JSON.stringify(n)}:[${JSON.stringify(viewBox)},${JSON.stringify(body)}]`;
});

const ts = `// GENERATED by scripts/build-icons.mjs from src/icons/svg. Do not edit: run \`npm run icons\`.
/* eslint-disable */

export type IconName =
${names.map((n) => `  | ${JSON.stringify(n)}`).join('\n')};

/** Icon name -> SVG body (24x24 viewBox), or [viewBox, body] for other sizes. */
export const icons: Record<IconName, string | [string, string]> = {
${entries.join(',\n')}
};

export const iconNames = Object.keys(icons) as IconName[];
`;

writeFileSync(OUT, ts);
console.log(
  `Wrote ${names.length} icons to ${OUT.pathname} (${(ts.length / 1024).toFixed(0)} KB); skipped ${duplicates} duplicates.`,
);
