import { Code, SubHeading } from './Section';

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
    <div className="overflow-hidden rounded-lg border border-cs-border-default">
      <table className="w-full text-left text-sm">
        <thead className="bg-cs-background-muted text-xs text-cs-foreground-muted">
          <tr>
            <th className="px-4 py-2 font-medium">Token</th>
            <th className="px-4 py-2 font-medium">Classes</th>
            <th className="px-4 py-2 font-medium">Size</th>
            <th className="w-1/2 px-4 py-2 font-medium" aria-label="Preview" />
          </tr>
        </thead>
        <tbody>
          {SPACING.map(({ step, px, bar }) => (
            <tr key={step} className="border-t border-cs-border-default">
              <td className="px-4 py-2 font-mono text-xs text-cs-foreground-default">space-{step}</td>
              <td className="px-4 py-2 font-mono text-xs text-cs-foreground-muted">
                p-{step} · gap-{step} · w-{step}
              </td>
              <td className="px-4 py-2 font-mono text-xs text-cs-foreground-default">
                {px}px · {px / 16}rem
              </td>
              <td className="px-4 py-2">
                <span className={`block h-4 rounded-xs bg-cs-accent-background-default ${bar}`} />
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
      <p className="mb-4 text-sm text-cs-foreground-muted">
        Tailwind's default 4px scale (<Code>--spacing: 0.25rem</Code>). The token name is the class
        suffix: <Code>space-4</Code> = <Code>p-4</Code> = 16px. Use the same steps for padding,
        margin, gap, width and height. No arbitrary values like <Code>p-[13px]</Code>.
      </p>
      <SpacingScale />

      <SubHeading>Radius (placeholder: Tailwind defaults)</SubHeading>
      <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-7">
        {RADIUS.map(({ cls, px }) => (
          <div key={cls}>
            <div className={`h-16 border border-cs-border-strong bg-cs-background-muted ${cls}`} />
            <div className="mt-2 font-mono text-xs text-cs-foreground-default">{cls}</div>
            <div className="font-mono text-xs text-cs-foreground-muted">{px}</div>
          </div>
        ))}
      </div>

      <SubHeading>Shadow (placeholder: Tailwind defaults)</SubHeading>
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {SHADOW.map((cls) => (
          <div key={cls}>
            <div className={`h-16 rounded-lg bg-cs-background-default ${cls}`} />
            <div className="mt-3 font-mono text-xs text-cs-foreground-default">{cls}</div>
          </div>
        ))}
      </div>
    </>
  );
}
