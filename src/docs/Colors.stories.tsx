import type { Meta, StoryObj } from '@storybook/react-vite';
import tokens from '../tokens/colors.tokens.json';

type Token = { $type: string; $value: unknown };
type Group = Record<string, Token>;

const meta = { title: 'Foundations/Colors' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function describe({ hex, alpha }: { hex: string; alpha: number }) {
  return alpha === 1 ? hex : `${hex} at ${+(alpha * 100).toFixed(2)}%`;
}

function Swatches({ group }: { group: Group }) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Object.entries(group).map(([name, token]) => (
        <div key={name} className="flex items-center gap-3">
          {/* Swatch reads the token's own CSS variable: docs-only use of inline style. */}
          <div
            className="size-10 shrink-0 rounded-md border border-cs-border-default"
            style={{ background: `var(--color-${name})` }}
          />
          <div className="min-w-0">
            <div className="truncate font-mono text-xs text-cs-foreground-default">{name}</div>
            <div className="truncate font-mono text-xs text-cs-foreground-muted">
              {typeof token.$value === 'string'
                ? token.$value.replace(/^\{\w+\.|\}$/g, '')
                : describe(token.$value as { hex: string; alpha: number })}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export const Semantic: Story = {
  render: () => <Swatches group={tokens.semantic as unknown as Group} />,
};

export const Primitives: Story = {
  render: () => <Swatches group={tokens.primitives as unknown as Group} />,
};
