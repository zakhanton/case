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

/**
 * Link to a component page in the Storybook manager. Inside Storybook this is
 * relative; the artifact build sets VITE_STORYBOOK_URL to the deployed Storybook.
 */
export const docsHref = (id: string) =>
  `${import.meta.env.VITE_STORYBOOK_URL ?? './'}?path=/docs/${id}`;

