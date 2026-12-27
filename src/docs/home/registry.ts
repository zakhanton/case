// Component, template and page registry for the Storybook homepage.
// Built from every *.spec.md file in src/components/*, src/templates/* and
// src/pages/*, so a new one shows up in search as soon as its folder and spec
// exist.

const componentSpecs = import.meta.glob('../../components/*/*.spec.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const templateSpecs = import.meta.glob('../../templates/*/*.spec.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const pageSpecs = import.meta.glob('../../pages/*/*.spec.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export type DocSection = 'components' | 'templates' | 'pages';

export interface ComponentEntry {
  name: string;
  section: DocSection;
  /** First paragraph of the spec. */
  summary: string;
  /** Whole spec, lowercased, for full-text search. */
  haystack: string;
  /** Storybook docs page id, e.g. components-button--docs, templates-appshell--docs. */
  docsId: string;
}

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const entries = (specs: Record<string, string>, section: DocSection): ComponentEntry[] =>
  Object.entries(specs)
    .map(([path, raw]) => {
      const name = path.split('/').at(-2) ?? path;
      const summary =
        raw
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .find((p) => p && !p.startsWith('#') && !p.startsWith('|')) ?? '';
      return {
        name,
        section,
        summary,
        haystack: `${name}\n${raw}`.toLowerCase(),
        // Storybook ids lowercase the title without separating words: Components/KpiCard -> components-kpicard.
        docsId: `${section}-${name.toLowerCase()}--docs`,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

export const components = entries(componentSpecs, 'components');
export const templates = entries(templateSpecs, 'templates');
export const pages = entries(pageSpecs, 'pages');

/** Hash route of a component's, template's or portal page's own page in the artifact, e.g. #/components/badge, #/pages/alert-station. */
export const artifactHref = (name: string, section: DocSection = 'components') =>
  `#/${section}/${kebab(name)}`;

/**
 * Link to the page of a component, template or portal page. Inside Storybook it is the Storybook
 * docs page; the artifact build (VITE_COMPONENT_PAGES) has its own page for each.
 */
export const docsHref = (c: ComponentEntry) =>
  import.meta.env.VITE_COMPONENT_PAGES === 'artifact'
    ? artifactHref(c.name, c.section)
    : `${import.meta.env.VITE_STORYBOOK_URL ?? './'}?path=/docs/${c.docsId}`;
