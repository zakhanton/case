import { Badge } from '../../components';
import typography from '../../tokens/typography.json';
import { useCopy } from './useCopy';

// typography.json is the source of the text styles; `npm run tokens` turns it
// into the text-* classes. Each class sets size, line height and default weight.
type Style = {
  token: string;
  name: string;
  size: number;
  line: number;
  weights: number[];
  uppercase?: boolean;
  font?: 'mono';
  /** The one component allowed to use the style. */
  onlyIn?: string;
  use: string;
};

const styles = typography.styles as Style[];

const WEIGHT: Record<number, { label: string; cls: string }> = {
  400: { label: 'Regular', cls: 'font-normal' },
  500: { label: 'Medium', cls: 'font-medium' },
  600: { label: 'Semibold', cls: 'font-semibold' },
  700: { label: 'Bold', cls: 'font-bold' },
};

// Class strings written out in full so Tailwind generates them.
const CLASS: Record<string, string> = {
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
  h4: 'text-h4',
  h5: 'text-h5',
  'body-l': 'text-body-l',
  'body-m': 'text-body-m',
  'body-s': 'text-body-s',
  caps: 'text-caps',
  caption: 'text-caption',
  'code-m': 'text-code-m',
  'code-s': 'text-code-s',
};

export function TextStyles() {
  const { copied, copy } = useCopy();
  return (
    <div className="divide-y divide-line rounded-lg border border-line">
      {styles.map((s) => {
        const cls = CLASS[s.token] ?? `text-${s.token}`;
        return (
          <div key={s.token} className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-start md:gap-6">
            <div className="shrink-0 md:w-64">
              <div className="flex flex-wrap items-center gap-m">
                <span className="text-body-m font-medium text-on-surface">{s.name}</span>
                {s.onlyIn && <Badge variant="warning-muted" size="xs" leadingIcon="info" label={`Only in ${s.onlyIn}`} />}
              </div>
              <div className="font-mono text-body-s text-on-surface-muted">
                {s.size}/{s.line} · {s.weights.map((w) => `${WEIGHT[w].label} ${w}`).join(', ')}
                {s.uppercase ? ' · all caps' : ''}
                {s.font === 'mono' ? ' · Noto Sans Mono' : ''}
              </div>
              <div className="mt-1 text-body-s text-on-surface-muted">{s.use}</div>
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              {s.weights.map((w, i) => {
                const full = i === 0 ? cls : `${cls} ${WEIGHT[w].cls}`;
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => copy(full)}
                    title="Copy classes"
                    className="flex w-full min-w-0 items-baseline gap-4 rounded-md p-1 text-left hover:bg-surface-muted"
                  >
                    <span className={`min-w-0 flex-1 truncate text-on-surface ${full}`}>
                      {s.font === 'mono' ? 'ROUND(operational.noi / rentroll.units, 2)' : 'Net operating income, Q3 2026'}
                    </span>
                    <span className="shrink-0 font-mono text-body-s text-on-surface-muted">
                      {copied === full ? 'Copied' : full}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
