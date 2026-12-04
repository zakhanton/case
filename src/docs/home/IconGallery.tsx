import { useEffect, useMemo, useState } from 'react';
import { Icon, iconNames, type IconName, type IconSize } from '../../components';
import { useCopy } from './useCopy';

// Style filters, matched on the end of the icon name (see Icon.spec.md).
const STYLES = [
  // Regular weight (no style suffix) is the default style of the set.
  { id: 'regular', label: 'Regular', test: (n: string) => !/-(light|fill|duotone|broken)(-|$)/.test(n) },
  { id: 'all', label: 'All styles', test: () => true },
  { id: 'light', label: 'Light', test: (n: string) => /-light(-\d+)?$/.test(n) },
  { id: 'fill', label: 'Fill', test: (n: string) => /-fill(-\d+)?$/.test(n) },
  { id: 'duotone', label: 'Duotone', test: (n: string) => n.includes('-duotone') },
  { id: 'broken', label: 'Broken line', test: (n: string) => n.includes('-broken') },
] as const;
type StyleId = (typeof STYLES)[number]['id'];

const SIZES: IconSize[] = [16, 20, 24];

/** Tiles rendered at once; "Show more" adds another page. */
const PAGE = 240;

const chip = (active: boolean) =>
  'rounded-full border px-3 py-1 text-body-m transition-colors ' +
  (active
    ? 'border-line-accent bg-accent-muted text-on-accent-muted'
    : 'border-line bg-surface text-on-surface hover:bg-surface-muted');

export function IconGallery() {
  const [query, setQuery] = useState('');
  const [style, setStyle] = useState<StyleId>('regular');
  const [size, setSize] = useState<IconSize>(16);
  const [limit, setLimit] = useState(PAGE);
  const { copied, copy } = useCopy();

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/[\s_-]+/).filter(Boolean);
    const test = STYLES.find((s) => s.id === style)!.test;
    return iconNames.filter((n) => test(n) && terms.every((t) => n.includes(t)));
  }, [query, style]);

  useEffect(() => setLimit(PAGE), [query, style]);

  return (
    <div>
      <label className="block">
        <span className="sr-only">Search icons</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${iconNames.length.toLocaleString('en')} icons by name, e.g. home, chart, user`}
          className="h-12 w-full rounded-lg border border-line bg-surface px-4 text-body-l text-on-surface placeholder:text-on-surface-muted focus:border-line-accent focus:outline-2 focus:outline-line-accent"
        />
      </label>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {STYLES.map((s) => (
          <button key={s.id} type="button" onClick={() => setStyle(s.id)} aria-pressed={style === s.id} className={chip(style === s.id)}>
            {s.label}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-2 text-body-m text-on-surface-muted">
          Size
          {SIZES.map((s) => (
            <button key={s} type="button" onClick={() => setSize(s)} aria-pressed={size === s} className={chip(size === s)}>
              {s}
            </button>
          ))}
        </span>
      </div>

      <p className="mt-4 text-body-m text-on-surface-muted" aria-live="polite">
        {results.length.toLocaleString('en')} {results.length === 1 ? 'icon' : 'icons'}. Click one to copy its
        name.
      </p>

      {results.length ? (
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {results.slice(0, limit).map((name) => (
            <IconTile key={name} name={name} size={size} copied={copied === name} onCopy={copy} />
          ))}
        </ul>
      ) : null}
      {results.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + PAGE * 4)} className={'mt-4 ' + chip(false)}>
          Show more ({(results.length - limit).toLocaleString('en')} left)
        </button>
      )}
      {!results.length && (
        <p className="mt-3 text-body-m text-on-surface-muted">No icon matches “{query}”.</p>
      )}
    </div>
  );
}

function IconTile({
  name,
  size,
  copied,
  onCopy,
}: {
  name: IconName;
  size: IconSize;
  copied: boolean;
  onCopy: (name: string) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onCopy(name)}
        title={`Copy “${name}”`}
        className="flex h-full w-full flex-col items-center gap-3 rounded-lg border border-line bg-surface px-2 pt-5 pb-3 text-on-surface transition-colors hover:border-line-accent hover:bg-surface-muted"
      >
        <span className="flex h-8 items-center">
          <Icon name={name} size={size} />
        </span>
        <span className={'w-full truncate text-center font-mono text-body-s ' + (copied ? 'text-on-surface-success' : 'text-on-surface-muted')}>
          {copied ? 'Copied' : name}
        </span>
      </button>
    </li>
  );
}
