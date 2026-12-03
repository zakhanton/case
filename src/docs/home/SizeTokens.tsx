import spacing from '../../tokens/spacing.json';
import { Code, Collapsible, SubHeading } from './Section';
import { useCopy } from './useCopy';

type Suggestion = { token: string; px: string; use: string };
type SuggestionGroup = { name: string; note: string; items: Suggestion[] };

/** Suggested steps by use (src/tokens/spacing.json). Click to copy the classes. */
export function SuggestedSpacing() {
  const { copied, copy } = useCopy();
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {(spacing.groups as SuggestionGroup[]).map((g) => (
        <div key={g.name} className="rounded-lg border border-line p-3">
          <div className="text-body-m font-medium text-on-surface">{g.name}</div>
          <p className="text-body-s text-on-surface-muted">{g.note}</p>
          <ul className="mt-2 space-y-1">
            {g.items.map((i) => (
              <li key={i.token + i.use}>
                <button
                  type="button"
                  onClick={() => copy(i.token)}
                  title="Copy classes"
                  className="flex w-full items-baseline gap-3 rounded-md p-1 text-left hover:bg-surface-muted"
                >
                  <span className="w-24 shrink-0 font-mono text-body-s text-on-surface">
                    {copied === i.token ? 'Copied' : i.token}
                  </span>
                  <span className="min-w-0 flex-1 text-body-s text-on-surface-muted">{i.use}</span>
                  <span className="shrink-0 font-mono text-body-s text-on-surface-muted">{i.px}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// Class strings are written out in full so Tailwind generates them.
const SPACING = [
  { step: '0.5', px: 2, bar: 'w-0.5' },
  { step: '1', px: 4, bar: 'w-1' },
  { step: '1.5', px: 6, bar: 'w-1.5' },
  { step: '2', px: 8, bar: 'w-2' },
  { step: '2.5', px: 10, bar: 'w-2.5' },
  { step: '3', px: 12, bar: 'w-3' },
  { step: '4', px: 16, bar: 'w-4' },
  { step: '5', px: 20, bar: 'w-5' },
  { step: '6', px: 24, bar: 'w-6' },
  { step: '8', px: 32, bar: 'w-8' },
  { step: '10', px: 40, bar: 'w-10' },
  { step: '12', px: 48, bar: 'w-12' },
  { step: '16', px: 64, bar: 'w-16' },
  { step: '20', px: 80, bar: 'w-20' },
  { step: '24', px: 96, bar: 'w-24' },
  { step: '32', px: 128, bar: 'w-32' },
];

const RADIUS = [
  { cls: 'rounded-xs', px: '2px' },
  { cls: 'rounded-sm', px: '4px' },
  { cls: 'rounded-md', px: '6px' },
  { cls: 'rounded-lg', px: '8px' },
  { cls: 'rounded-xl', px: '12px' },
  { cls: 'rounded-2xl', px: '16px' },
  { cls: 'rounded-full', px: '9999px' },
];

const SHADOW = ['shadow-xs', 'shadow-sm', 'shadow-md', 'shadow-lg', 'shadow-xl'];

export function SpacingScale() {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      <table className="w-full text-left text-body-m">
        <thead className="bg-surface-muted text-body-s text-on-surface-muted">
          <tr>
            <th className="px-4 py-2 font-medium">Token</th>
            <th className="px-4 py-2 font-medium">Classes</th>
            <th className="px-4 py-2 font-medium">Size</th>
            <th className="w-1/2 px-4 py-2 font-medium" aria-label="Preview" />
          </tr>
        </thead>
        <tbody>
          {SPACING.map(({ step, px, bar }) => (
            <tr key={step} className="border-t border-line">
              <td className="px-4 py-2 font-mono text-body-s text-on-surface">space-{step}</td>
              <td className="px-4 py-2 font-mono text-body-s text-on-surface-muted">
                p-{step} · gap-{step} · w-{step}
              </td>
              <td className="px-4 py-2 font-mono text-body-s text-on-surface">
                {px}px · {px / 16}rem
              </td>
              <td className="px-4 py-2">
                <span className={`block h-4 rounded-xs bg-accent ${bar}`} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SizeTokens() {
  return (
    <>
      <SubHeading>Spacing</SubHeading>
      <p className="mb-4 text-body-m text-on-surface-muted">
        Tailwind's default 4px scale (<Code>--spacing: 0.25rem</Code>). The token name is the class
        suffix: <Code>space-4</Code> = <Code>p-4</Code> = 16px. Use the same steps for padding,
        margin, gap, width and height. No arbitrary values like <Code>p-[13px]</Code>. Start from
        the suggested step for the job; click one to copy its classes.
      </p>
      <SuggestedSpacing />
      <Collapsible title={`Spacing scale: all steps (${SPACING.length})`}>
        <SpacingScale />
      </Collapsible>

      <SubHeading>Radius (placeholder: Tailwind defaults)</SubHeading>
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {RADIUS.map(({ cls, px }) => (
          <div key={cls}>
            <div className={`h-16 border border-line-strong bg-surface-muted ${cls}`} />
            <div className="mt-2 font-mono text-body-s text-on-surface">{cls}</div>
            <div className="font-mono text-body-s text-on-surface-muted">{px}</div>
          </div>
        ))}
      </div>

      <SubHeading>Shadow (placeholder: Tailwind defaults)</SubHeading>
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {SHADOW.map((cls) => (
          <div key={cls}>
            <div className={`h-16 rounded-lg bg-surface ${cls}`} />
            <div className="mt-3 font-mono text-body-s text-on-surface">{cls}</div>
          </div>
        ))}
      </div>
    </>
  );
}
