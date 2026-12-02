import { ColorTokens, colorCounts } from './ColorTokens';
import { ComponentSearch } from './ComponentSearch';
import { components } from './registry';
import { Code, Section } from './Section';
import { SizeTokens } from './SizeTokens';
import { TextStyles } from './TextStyles';

const NAV = [
  { id: 'components', label: 'Components' },
  { id: 'colors', label: 'Colors' },
  { id: 'sizes', label: 'Spacing & sizes' },
  { id: 'text', label: 'Text styles' },
];

export function Homepage() {
  const stats = [
    { value: components.length, label: components.length === 1 ? 'component' : 'components' },
    { value: colorCounts.semantic, label: 'semantic colors' },
    { value: colorCounts.primitives, label: 'primitive colors' },
  ];

  return (
    <div className="space-y-12 font-sans text-on-surface">
      <header>
        <p className="text-sm font-semibold text-on-surface-muted">sRE Design System</p>
        <h1 className="mt-2 text-4xl font-bold">Design system for real estate asset management</h1>
        <p className="mt-4 max-w-2xl text-base text-on-surface-muted">
          Tokens and components for the asset management and reporting portal. Every value here
          comes from <Code>src/tokens</Code>, and every component page shows its spec, live
          examples and props. Click a color to copy its token name.
        </p>

        <dl className="mt-6 flex flex-wrap gap-8">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-3xl font-semibold">{s.value}</dd>
              <dd className="text-xs text-on-surface-muted">{s.label}</dd>
            </div>
          ))}
        </dl>

        <nav className="mt-6 flex flex-wrap gap-2" aria-label="On this page">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className="rounded-full border border-line px-3 py-1 text-sm text-on-surface no-underline hover:border-line-accent hover:bg-surface-muted"
            >
              {n.label}
            </a>
          ))}
        </nav>
      </header>

      <Section
        id="components"
        title="Components"
        intro="Search by name, or by anything in a component's spec: a variant, a prop, a state or a rule. Each result opens the component's own page, which you can link to directly."
      >
        <ComponentSearch />
      </Section>

      <Section
        id="colors"
        title="Colors"
        intro={
          <>
            From the Figma variables export, with short Tailwind names. <Code>X</Code> is a
            background and <Code>on-X</Code> is the text on it; states add <Code>-hover</Code>,{' '}
            <Code>-pressed</Code> or <Code>-disabled</Code>: <Code>bg-primary</Code>,{' '}
            <Code>hover:bg-primary-hover</Code>, <Code>text-on-primary</Code>,{' '}
            <Code>text-on-surface-muted</Code>, <Code>border-line</Code>. Under each token is its
            current Figma name, until Figma is renamed to match.
          </>
        }
      >
        <ColorTokens />
      </Section>

      <Section
        id="sizes"
        title="Spacing & sizes"
        placeholder="Radius and shadow show Tailwind defaults until the real sRE values are added to src/tokens."
      >
        <SizeTokens />
      </Section>

      <Section
        id="text"
        title="Text styles"
        intro={
          <>
            Font family: <Code>font-sans</Code> (Noto Sans). Pair a size with a weight, e.g.{' '}
            <Code>text-sm font-medium</Code>.
          </>
        }
        placeholder="This is Tailwind's default type scale, not the sRE text styles yet. It will be replaced once the real styles are exported from Figma."
      >
        <TextStyles />
      </Section>
    </div>
  );
}
