// Component registry for the Storybook homepage.
// Built from every src/components/*/*.spec.md file, so a new component
// shows up in search as soon as its folder and spec exist.

const specs = import.meta.glob('../../components/*/*.spec.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export interface ComponentEntry {
  name: string;
  /** First paragraph of the spec. */
  summary: string;
  /** Whole spec, lowercased, for full-text search. */
  haystack: string;
  /** Storybook docs page id, e.g. components-button--docs. */
  docsId: string;
}

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export const components: ComponentEntry[] = Object.entries(specs)
  .map(([path, raw]) => {
    const name = path.split('/').at(-2) ?? path;
    const summary =
      raw
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .find((p) => p && !p.startsWith('#') && !p.startsWith('|')) ?? '';
    return {
      name,
      summary,
      haystack: `${name}\n${raw}`.toLowerCase(),
      docsId: `components-${kebab(name)}--docs`,
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

/** Hash route of a component's page in the artifact, e.g. #/components/badge. */
export const artifactHref = (name: string) => `#/components/${kebab(name)}`;

/**
 * Link to a component page. Inside Storybook it is the Storybook docs page;
 * the artifact build (VITE_COMPONENT_PAGES) has its own page per component.
 */
export const docsHref = (c: ComponentEntry) =>
  import.meta.env.VITE_COMPONENT_PAGES === 'artifact'
    ? artifactHref(c.name)
    : `${import.meta.env.VITE_STORYBOOK_URL ?? './'}?path=/docs/${c.docsId}`;

