// Placeholder type scale: Tailwind's defaults until the real sRE text styles land.
// Class strings are written out in full so Tailwind generates them.

const SIZES = [
  { cls: 'text-4xl', size: '36px', line: '40px', use: 'Page title' },
  { cls: 'text-3xl', size: '30px', line: '36px', use: 'Dashboard KPI' },
  { cls: 'text-2xl', size: '24px', line: '32px', use: 'Section heading' },
  { cls: 'text-xl', size: '20px', line: '28px', use: 'Card title' },
  { cls: 'text-lg', size: '18px', line: '28px', use: 'Subheading' },
  { cls: 'text-base', size: '16px', line: '24px', use: 'Body' },
  { cls: 'text-sm', size: '14px', line: '20px', use: 'Body small, tables, buttons' },
  { cls: 'text-xs', size: '12px', line: '16px', use: 'Captions, labels' },
];

const WEIGHTS = [
  { cls: 'font-normal', weight: 400 },
  { cls: 'font-medium', weight: 500 },
  { cls: 'font-semibold', weight: 600 },
  { cls: 'font-bold', weight: 700 },
];

export function TextStyles() {
  return (
    <>
      <div className="divide-y divide-cs-border-default rounded-lg border border-cs-border-default">
        {SIZES.map(({ cls, size, line, use }) => (
          <div key={cls} className="flex flex-col gap-2 px-4 py-4 md:flex-row md:items-baseline md:gap-6">
            <div className="shrink-0 md:w-48">
              <div className="font-mono text-xs text-cs-foreground-default">{cls}</div>
              <div className="font-mono text-xs text-cs-foreground-muted">
                {size} / {line}
              </div>
              <div className="text-xs text-cs-foreground-muted">{use}</div>
            </div>
            <div className={`min-w-0 truncate text-cs-foreground-default ${cls}`}>
              Net operating income, Q3 2026
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {WEIGHTS.map(({ cls, weight }) => (
          <div key={cls} className="rounded-lg border border-cs-border-default p-4">
            <div className={`text-2xl text-cs-foreground-default ${cls}`}>Aa 123</div>
            <div className="mt-2 font-mono text-xs text-cs-foreground-default">{cls}</div>
            <div className="font-mono text-xs text-cs-foreground-muted">{weight}</div>
          </div>
        ))}
      </div>
    </>
  );
}
