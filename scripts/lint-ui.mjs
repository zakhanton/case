// Checks the code against the design rules a script can decide: hardcoded
// values, tokens, icon style, capitalization, message wording and spec
// structure. Rules that need judgment are in src/docs/guidelines/ui-review.md.
//
//   npm run lint:ui                      every file
//   npm run lint:ui -- src/pages/A.tsx   only these files or folders
//
// A deliberate exception gets a comment on the line above (or the same line)
// with the rule and the reason:
//   // lint-ui-ignore casing: the record's name as people wrote it
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import ts from 'typescript';

const ROOT = resolve(new URL('..', import.meta.url).pathname);
const args = process.argv.slice(2);
const problems = [];

const walk = (path) =>
  statSync(path).isDirectory() ? readdirSync(path).flatMap((name) => walk(join(path, name))) : [path];

for (const arg of args) {
  if (!existsSync(resolve(arg))) {
    console.error(`No such file or folder: ${arg}`);
    process.exit(2);
  }
}
const roots = args.length ? args.map((a) => resolve(a)) : [join(ROOT, 'src')];
const files = roots.flatMap(walk).filter((f) => /\.tsx?$/.test(f) && !/\.(generated|d)\.ts$/.test(f));

/* ---------- Icons ---------- */

// Icon name -> SVG body, to tell a light (1px) icon from a regular (2px) one: the name does not always say.
const icons = new Map(
  [
    ...readFileSync(join(ROOT, 'src/components/Icon/icons.generated.ts'), 'utf8').matchAll(/^("[^"]+"):(.+?),?$/gm),
  ].map((m) => [JSON.parse(m[1]), [JSON.parse(m[2])].flat().at(-1)]),
);
const STYLE_SUFFIX = /-(light|fill|duotone|duotone-line|duotone-fill-line|fill-light|broken-line)(-\d+|-v\d+)?$/;
/** Filled icons without a suffix, and the regular icon to use. */
const FILLED = { add: 'add-round' };
/** The only non-regular icons, and the component that owns each. */
const ICON_EXCEPTIONS = {
  'star-fill': 'src/components/Button/FavoriteButton.tsx',
  'pined-fill': 'src/components/Item/',
};

function iconProblem(name, file) {
  if (!icons.has(name)) return null; // TypeScript reports unknown names.
  if (ICON_EXCEPTIONS[name] && file.startsWith(ICON_EXCEPTIONS[name])) return null;
  if (FILLED[name]) return `"${name}" is a filled icon; use "${FILLED[name]}"`;
  if (STYLE_SUFFIX.test(name)) return `"${name}" is not a regular icon; use the version without a style suffix`;
  const body = icons.get(name);
  if (/stroke="currentColor"/.test(body) && !/stroke-width=/.test(body))
    return `"${name}" is a light icon (1px stroke); pick a regular one (2px stroke)`;
  return null;
}

/* ---------- Capitalization ---------- */

/** Short words that stay lowercase in Title Case unless first or last (capitalization.md). */
const MINOR = new Set('a an the and but or nor for so yet as at by in of off on per to up via vs'.split(' '));
const isFileName = (w) => /\.[a-z][a-z0-9]{1,4}$/i.test(w);
const words = (text) => text.split(/\s+/).filter((w) => !isFileName(w)).flatMap((w) => w.split(/[/–—-]+/)).map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''));
const startsLower = (w) => /^\p{Ll}/u.test(w);

/** The first word that breaks Title Case, or undefined. Hyphenated parts count as words. */
function notTitleCase(text) {
  const list = words(text).filter(Boolean);
  return list.find(
    (w, i) =>
      startsLower(w) &&
      !/[\p{Lu}\d._]/u.test(w) && // iOS, m², namespace.key
      !(MINOR.has(w) && i > 0 && i < list.length - 1),
  );
}

/** Text whose every major word is capitalized. Two-word names ("Harbor Point") look the same, so it needs three. */
function looksTitleCase(text) {
  const major = words(text).filter((w) => w && !MINOR.has(w));
  return major.length >= 3 && major.every((w) => /^\p{Lu}\p{Ll}/u.test(w));
}

const FIELDS = ['Input', 'SelectInput', 'MultiSelect', 'TextArea', 'DatePicker', 'RadioGroup', 'CheckboxGroup'];
/** component -> props shown in Title Case. */
const TITLE_PROPS = {
  PageHeader: ['title', 'backTitle'],
  PanelHeader: ['title'],
  PopupHeader: ['title'],
  WidgetHeader: ['title'],
  Tooltip: ['title'],
  IconButton: ['label'],
  TableAction: ['label'],
  NavigationGroup: ['title', 'label'],
  NavigationItem: ['label'],
  NavigationSubmenuGroup: ['title', 'label'],
  NavigationSubmenuItem: ['label'],
  ...Object.fromEntries(FIELDS.map((f) => [f, ['label']])),
  MultiSelect: ['label', 'addLabel'],
};
/** Components whose text children are in Title Case. */
const TITLE_CHILDREN = new Set(['Button', 'TabsTrigger', 'EmptyTitle', 'Label', 'NavigationItem', 'NavigationSubmenuItem']);
/** component -> props shown in sentence case. `placeholder` and `error` are, on every component. */
const SENTENCE_PROPS = {
  Checkbox: ['title'],
  RadioButton: ['title'],
  Switch: ['title'],
  Alert: ['title', 'description'],
  Toast: ['message'],
  KpiCard: ['label'],
  Badge: ['label'],
};

/* ---------- Messages ---------- */

const MESSAGE_PROPS = { Alert: ['title', 'description'], Toast: ['message'] };
const MESSAGE_RULES = [
  [/!/, 'no exclamation marks'],
  [/\b(oops|whoops|uh-oh|sorry)\b/i, 'no apologies or jokes; say what happened'],
  [/\bplease\b/i, 'no "please"; say what to do'],
  [/^error\b/i, 'do not start with "Error"; say what happened'],
  [/\b(something went wrong|an error occurred|invalid (input|value)|unknown error)\b/i, 'too vague; name what failed and what to do'],
];

/* ---------- Classes and styles ---------- */

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose';
const UTILITY = '(?:bg|text|border(?:-[xytrbl])?|outline|ring|fill|stroke|from|via|to|divide|decoration|placeholder|caret|shadow|accent)';
const re = {
  palette: new RegExp(`^${UTILITY}-(?:(?:${PALETTE})-\\d{2,3}|white|black)(?:/\\d+)?$`),
  primitive: new RegExp(`^${UTILITY}-(?:cs-[a-z]+-\\d{3}|alpha-\\d+)$`),
  textSize: /^text-(xs|sm|base|lg|xl|\d+xl)$/,
  arbitrary: /^-?[a-z][a-z0-9-]*-\[.+\](?:\/\d+)?$/,
  arbitraryProperty: /^\[[a-z-]+:.+\]$/,
};
const COLOR = /(^|[\s[:,(])#([0-9a-f]{8}|[0-9a-f]{6})\b|^#[0-9a-f]{3,4}$|\[#[0-9a-f]{3,8}\]|\b(rgba?|hsla?|oklch|oklab)\(/i;
const VISUAL =
  /^(color|background|border|outline|font|lineHeight|letterSpacing|padding|margin|gap|rowGap|columnGap|width|height|min(Width|Height)|max(Width|Height)|boxShadow|opacity|top|left|right|bottom|inset|zIndex)/;

/** The utility of a Tailwind class, without its variants: everything after the last colon outside brackets. */
function utility(cls) {
  let depth = 0;
  let start = 0;
  for (let i = 0; i < cls.length; i++) {
    if (cls[i] === '[') depth++;
    else if (cls[i] === ']') depth--;
    else if (cls[i] === ':' && depth === 0) start = i + 1;
  }
  return cls.slice(start).replace(/^!|!$/g, '');
}

/* ---------- Checking a file ---------- */

const RAW = {
  button: 'Button or IconButton',
  input: 'Input, Checkbox, RadioButton or Switch',
  select: 'SelectInput',
  textarea: 'TextArea',
  table: 'Table',
  img: 'Image',
  svg: 'Icon or Chart',
};

function checkFile(path) {
  const file = relative(ROOT, path);
  const text = readFileSync(path, 'utf8');
  const lines = text.split('\n');
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

  const isDocsPage = /^src\/docs\/(home|artifact)\//.test(file) || /^src\/docs\/[^/]+$/.test(file);
  // Pages, templates and the examples shown in them are built from library components only.
  const composes = /^src\/(pages|templates|docs\/examples)\//.test(file);

  const report = (node, rule, message) => {
    const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
    const ignored = [lines[line], lines[line - 1] ?? ''].some((l) => new RegExp(`lint-ui-ignore ${rule}: \\S`).test(l));
    if (!ignored) problems.push({ file, line: line + 1, column: character + 1, rule, message });
  };

  /** Every string in an expression that can be shown: 'a', cond ? 'a' : 'b', x ?? 'a'. */
  const strings = (node) => {
    if (!node) return [];
    if (ts.isStringLiteralLike(node)) return [node];
    if (ts.isJsxExpression(node) || ts.isParenthesizedExpression(node)) return strings(node.expression);
    if (ts.isConditionalExpression(node)) return [...strings(node.whenTrue), ...strings(node.whenFalse)];
    if (ts.isBinaryExpression(node) && /^(\?\?|\|\||&&)$/.test(node.operatorToken.getText(source))) return strings(node.right);
    return [];
  };

  const title = (node, value, where) => {
    const word = notTitleCase(value);
    if (word) report(node, 'casing', `${where} is Title Case: "${word}" in "${value}" should start with a capital`);
  };
  const sentence = (node, value, where) => {
    if (looksTitleCase(value)) report(node, 'casing', `${where} is sentence case: "${value}"`);
  };
  const message = (node, value) => {
    for (const [pattern, why] of MESSAGE_RULES) if (pattern.test(value)) report(node, 'message', `"${value}": ${why}`);
  };

  const checkClasses = (node, value) => {
    for (const cls of value.split(/\s+/).filter(Boolean)) {
      const u = utility(cls);
      if (re.arbitrary.test(u) || re.arbitraryProperty.test(u)) report(node, 'hardcoded', `Arbitrary value "${cls}": use a token`);
      else if (re.palette.test(u)) report(node, 'token', `"${cls}" is not a design token: use a semantic color`);
      else if (re.primitive.test(u) && !isDocsPage) report(node, 'token', `"${cls}" is a primitive color: use a semantic one`);
      else if (re.textSize.test(u)) report(node, 'token', `"${cls}" is not one of our text styles (text-body-m, text-h4, …)`);
      else if (u === 'font-mono' && !isDocsPage) report(node, 'token', 'font-mono is only for documentation pages');
      else if (/^text-code-[ms]$/.test(u) && !file.startsWith('src/components/ExpressionEditor/') && !isDocsPage)
        report(node, 'token', `"${cls}" is only for the ExpressionEditor`);
    }
  };

  const checkElement = (node) => {
    const name = node.tagName.getText(source);
    if (RAW[name] && (composes || (name === 'img' && !/^src\/components\/(Image|Avatar)\//.test(file) && !isDocsPage)))
      report(node, 'library', `<${name}> outside the library: use ${RAW[name]}`);

    for (const attr of node.attributes.properties) {
      if (!ts.isJsxAttribute(attr)) continue;
      const prop = attr.name.getText(source);
      if (prop === 'style' && attr.initializer?.expression && ts.isObjectLiteralExpression(attr.initializer.expression)) {
        for (const p of attr.initializer.expression.properties) {
          if (ts.isPropertyAssignment(p) && VISUAL.test(p.name.getText(source)) && (ts.isStringLiteralLike(p.initializer) || ts.isNumericLiteral(p.initializer)))
            report(p, 'hardcoded', `Inline style ${p.getText(source)}: use a token class`);
        }
      }
      for (const s of strings(attr.initializer)) {
        if (/^(icon|name|leadingIcon|trailingIcon)$/i.test(prop) && (prop !== 'name' || name === 'Icon')) {
          const why = iconProblem(s.text, file);
          if (why) report(s, 'icon', why);
        }
        if (TITLE_PROPS[name]?.includes(prop)) title(s, s.text, `${name} ${prop}`);
        if (SENTENCE_PROPS[name]?.includes(prop) || prop === 'placeholder' || (prop === 'error' && /^[A-Z]/.test(name)))
          sentence(s, s.text, `${name} ${prop}`);
        if (MESSAGE_PROPS[name]?.includes(prop) || (prop === 'error' && /^[A-Z]/.test(name))) message(s, s.text);
      }
    }
  };

  const visit = (node) => {
    if (ts.isJsxElement(node) && TITLE_CHILDREN.has(node.openingElement.tagName.getText(source))) {
      const name = node.openingElement.tagName.getText(source);
      // Text mixed with values ("Delete {n} units") is checked only when it is one plain text.
      const parts = node.children.filter((c) => !(ts.isJsxText(c) && !c.text.trim()));
      if (parts.length === 1) {
        if (ts.isJsxText(parts[0])) title(node.openingElement, parts[0].text.trim().replace(/\s+/g, ' '), `${name} text`);
        else for (const s of strings(parts[0])) title(s, s.text, `${name} text`);
      }
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) checkElement(node);
    // Icons and toast messages set in objects: { icon: 'map' }, toast.show({ message: '…' }).
    if (ts.isPropertyAssignment(node) && ts.isStringLiteralLike(node.initializer)) {
      const key = node.name.getText(source);
      if (/^(icon|leadingIcon|trailingIcon)$/.test(key)) {
        const why = iconProblem(node.initializer.text, file);
        if (why) report(node.initializer, 'icon', why);
      }
    }
    if (ts.isCallExpression(node) && /\btoast\.show$/.test(node.expression.getText(source)) && node.arguments[0] && ts.isObjectLiteralExpression(node.arguments[0])) {
      for (const p of node.arguments[0].properties) {
        if (ts.isPropertyAssignment(p) && p.name.getText(source) === 'message')
          for (const s of strings(p.initializer)) {
            sentence(s, s.text, 'Toast message');
            message(s, s.text);
          }
      }
    }
    if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) {
      if (!ts.isImportDeclaration(node.parent)) {
        checkClasses(node, node.text);
        // Colors inside classes (bg-[#123456]) are reported as arbitrary values above.
        const rest = node.text.replace(/\S*-\[\S+\]\S*/g, '');
        if (COLOR.test(rest)) report(node, 'hardcoded', `Color "${rest.trim().slice(0, 60)}": use a color token`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

/* ---------- Folders ---------- */

/** Every component, template and page has code, stories, a spec with the shared sections, and an index. */
function checkFolder(section, name) {
  const dir = join(ROOT, 'src', section, name);
  if (!roots.some((r) => dir.startsWith(r) || r.startsWith(`${dir}/`))) return;
  const add = (file, message) => problems.push({ file: `src/${section}/${name}/${file}`, line: 1, column: 1, rule: 'spec', message });
  // A folder of several parts (Header, Footer) has a file per part instead of <Name>.tsx.
  if (!readdirSync(dir).some((f) => /^[A-Z]\w*\.tsx$/.test(f))) add(`${name}.tsx`, 'missing');
  for (const file of [`${name}.stories.tsx`, `${name}.spec.md`, 'index.ts'])
    if (!existsSync(join(dir, file))) add(file, 'missing');
  const spec = join(dir, `${name}.spec.md`);
  if (!existsSync(spec)) return;
  const text = readFileSync(spec, 'utf8');
  for (const heading of ['When to Use', 'Rules'])
    if (!new RegExp(`^## ${heading}$`, 'm').test(text)) add(`${name}.spec.md`, `no "## ${heading}" section`);
}

files.forEach(checkFile);
for (const section of ['components', 'templates', 'pages'])
  for (const d of readdirSync(join(ROOT, 'src', section), { withFileTypes: true })) if (d.isDirectory()) checkFolder(section, d.name);

for (const p of problems) console.log(`${p.file}:${p.line}:${p.column}  ${p.rule}  ${p.message}`);
console.log(problems.length ? `\n${problems.length} problem${problems.length === 1 ? '' : 's'}` : `No problems in ${files.length} files`);
process.exit(problems.length ? 1 : 0);
