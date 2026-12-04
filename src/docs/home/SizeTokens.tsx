import sizes from '../../tokens/sizes.json';
import { Code, Collapsible, SubHeading } from './Section';
import { useCopy } from './useCopy';

// sizes.json is the source of the semantic sizes; `npm run tokens` turns it
// into named spacing values usable with every sizing utility.
type SizeToken = { token: string; figma?: string; rem: number; use?: string };
type SizeGroup = { name: string; note: string; examples: string[]; tokens: SizeToken[] };

// Preview classes, written out in full so Tailwind generates them.
const PREVIEW: Record<string, string> = {
  xs: 'w-xs',
  s: 'w-s',
  m: 'w-m',
  l: 'w-l',
  xl: 'w-xl',
  xxl: 'w-xxl',
  xxxl: 'w-xxxl',
  height1: 'h-height1',
  'height1-25': 'h-height1-25',
  'height1-5': 'h-height1-5',
  height2: 'h-height2',
  height3: 'h-height3',
  height4: 'h-height4',
  height5: 'h-height5',
  width15: 'w-width15',
  width23: 'w-width23',
  width30: 'w-width30',
  width40: 'w-width40',
};

const PREFIX: Record<string, string> = { Spacing: 'p-', Height: 'h-', Width: 'w-' };

function Preview({ group, token }: { group: string; token: string }) {
  const cls = PREVIEW[token];
  if (group === 'Height') return <span className={`block w-8 rounded-xs bg-accent ${cls}`} />;
  return <span className={`block h-height1 max-w-full rounded-xs bg-accent ${cls}`} />;
}

/** Semantic sizes from src/tokens/sizes.json. Click a token to copy its class. */
export function SemanticSizes() {
  const { copied, copy } = useCopy();
  return (
    <div className="space-y-6">
      {(sizes.groups as SizeGroup[]).map((g) => (
        <div key={g.name}>
          <div className="text-h5 text-on-surface">{g.name}</div>
          <p className="text-body-s text-on-surface-muted">
            {g.note} For example:{' '}
            {g.examples.map((e, i) => (
              <span key={e}>
                {i > 0 && ', '}
                <Code>{e}</Code>
              </span>
            ))}
          </p>
          <div className="mt-3 overflow-hidden rounded-lg border border-line">
            {g.tokens.map((t) => {
              const cls = `${PREFIX[g.name]}${t.token}`;
              return (
                <button
                  key={t.token}
                  type="button"
                  onClick={() => copy(cls)}
                  title="Copy class"
                  className="flex w-full flex-col gap-2 border-t border-line px-4 py-3 text-left first:border-t-0 hover:bg-surface-muted md:flex-row md:items-center md:gap-6"
                >
                  <span className="shrink-0 md:w-40">
                    <span className="block font-mono text-body-s text-on-surface">
                      {copied === cls ? 'Copied' : t.token}
                    </span>
                    <span className="block font-mono text-body-s text-on-surface-muted">
                      {t.rem}rem · {t.rem * 16}px
                    </span>
                  </span>
                  {t.use && (
                    <span className="min-w-0 text-body-s text-on-surface-muted md:w-80 md:shrink-0">{t.use}</span>
                  )}
                  <span className="flex min-w-0 flex-1 items-center">
                    <Preview group={g.name} token={t.token} />
                  </span>
                </button>
              );
            })}
          </div>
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

const BREAKPOINTS = [
  { prefix: 'sm:', px: 640 },
  { prefix: 'md:', px: 768 },
  { prefix: 'lg:', px: 1024 },
  { prefix: 'xl:', px: 1280 },
  { prefix: '2xl:', px: 1536 },
];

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
      <SubHeading>Semantic: use these in components</SubHeading>
      <p className="mb-4 text-body-m text-on-surface-muted">
        Spacing, height and width tokens work with every sizing utility: <Code>p-m</Code>,{' '}
        <Code>gap-xl</Code>, <Code>h-height2</Code>, <Code>size-height1</Code>,{' '}
        <Code>w-width23</Code>. Click a token to copy its class.
      </p>
      <SemanticSizes />

      <SubHeading>Breakpoints</SubHeading>
      <p className="mb-4 text-body-m text-on-surface-muted">
        Mobile first: a prefixed class applies from that width up, e.g.{' '}
        <Code>grid-cols-1 md:grid-cols-2</Code>.
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {BREAKPOINTS.map(({ prefix, px }) => (
          <div key={prefix} className="rounded-lg border border-line p-3">
            <div className="font-mono text-body-m text-on-surface">{prefix}</div>
            <div className="font-mono text-body-s text-on-surface-muted">
              ≥ {px}px · {px / 16}rem
            </div>
          </div>
        ))}
      </div>

      <Collapsible title={`Primitives: spacing scale, radius, shadow`}>
        <p className="mb-4 text-body-m text-on-surface-muted">
          The 4px scale under the semantic sizes (<Code>--spacing: 0.25rem</Code>):{' '}
          <Code>p-4</Code> = 16px. Prefer the semantic tokens above; never use arbitrary values
          like <Code>p-[13px]</Code>.
        </p>
        <SpacingScale />

        <SubHeading>Radius</SubHeading>
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {RADIUS.map(({ cls, px }) => (
            <div key={cls}>
              <div className={`h-16 border border-line-strong bg-surface-muted ${cls}`} />
              <div className="mt-2 font-mono text-body-s text-on-surface">{cls}</div>
              <div className="font-mono text-body-s text-on-surface-muted">{px}</div>
            </div>
          ))}
        </div>

        <SubHeading>Shadow</SubHeading>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {SHADOW.map((cls) => (
            <div key={cls}>
              <div className={`h-16 rounded-lg bg-surface ${cls}`} />
              <div className="mt-3 font-mono text-body-s text-on-surface">{cls}</div>
            </div>
          ))}
        </div>
      </Collapsible>
    </>
  );
}
