import { useMemo, useState } from 'react';
import { components, docsHref, type ComponentEntry } from './registry';

/** Full-text search over specs: library components by default, or the `entries` given (templates, pages). */
export function ComponentSearch({
  entries = components,
  noun = 'component',
}: {
  entries?: ComponentEntry[];
  /** Singular, for the placeholder and empty text: "component", "template", "page". */
  noun?: string;
}) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return entries;
    return entries
      .filter((c) => terms.every((t) => c.haystack.includes(t)))
      .sort((a, b) => {
        // Name matches first.
        const an = terms.some((t) => a.name.toLowerCase().includes(t)) ? 0 : 1;
        const bn = terms.some((t) => b.name.toLowerCase().includes(t)) ? 0 : 1;
        return an - bn || a.name.localeCompare(b.name);
      });
  }, [query, entries]);

  return (
    <div>
      <label className="block">
        <span className="sr-only">Search {noun}s</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${entries.length} ${noun}${entries.length === 1 ? '' : 's'} by name, ${noun === 'component' ? 'variant, prop' : noun === 'page' ? 'screen, state' : 'part, layout'} or rule`}
          className="h-12 w-full rounded-lg border border-line bg-surface px-4 text-body-l text-on-surface placeholder:text-on-surface-muted focus:border-line-accent focus:outline-2 focus:outline-line-accent"
        />
      </label>

      {results.length ? (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((c) => (
            <li key={c.name}>
              <a
                href={docsHref(c)}
                target={import.meta.env.VITE_COMPONENT_PAGES === 'artifact' ? undefined : '_top'}
                className="block h-full rounded-lg border border-line bg-surface p-4 no-underline transition-colors hover:border-line-accent hover:bg-surface-muted"
              >
                <div className="text-h5 text-on-surface">{c.name}</div>
                <p className="mt-1 line-clamp-2 text-body-m text-on-surface-muted">{c.summary}</p>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-body-m text-on-surface-muted">
          No {noun} matches “{query}”. New {noun}s appear here once their folder has a{' '}
          <code className="font-mono">*.spec.md</code>.
        </p>
      )}
    </div>
  );
}
