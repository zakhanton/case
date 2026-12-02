import { useMemo, useState } from 'react';
import { components, docsHref } from './registry';

export function ComponentSearch() {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return components;
    return components
      .filter((c) => terms.every((t) => c.haystack.includes(t)))
      .sort((a, b) => {
        // Name matches first.
        const an = terms.some((t) => a.name.toLowerCase().includes(t)) ? 0 : 1;
        const bn = terms.some((t) => b.name.toLowerCase().includes(t)) ? 0 : 1;
        return an - bn || a.name.localeCompare(b.name);
      });
  }, [query]);

  return (
    <div>
      <label className="block">
        <span className="sr-only">Search components</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${components.length} component${components.length === 1 ? '' : 's'} by name, variant, prop or rule`}
          className="h-12 w-full rounded-lg border border-cs-border-default bg-cs-background-default px-4 text-base text-cs-foreground-default placeholder:text-cs-foreground-muted focus:border-cs-border-accent focus:outline-2 focus:outline-cs-border-accent"
        />
      </label>

      {results.length ? (
        <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((c) => (
            <li key={c.name}>
              <a
                href={docsHref(c.docsId)}
                target="_top"
                className="block h-full rounded-lg border border-cs-border-default bg-cs-background-default p-4 no-underline transition-colors hover:border-cs-border-accent hover:bg-cs-background-muted"
              >
                <div className="text-base font-semibold text-cs-foreground-default">{c.name}</div>
                <p className="mt-1 line-clamp-2 text-sm text-cs-foreground-muted">{c.summary}</p>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-cs-foreground-muted">
          No component matches “{query}”. New components appear here once their folder has a{' '}
          <code className="font-mono">*.spec.md</code>.
        </p>
      )}
    </div>
  );
}
