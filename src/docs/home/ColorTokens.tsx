import { useState } from 'react';
import tokens from '../../tokens/colors.tokens.json';
import { SubHeading } from './Section';

type RawValue = string | { hex: string; alpha: number };
type Token = { $type: string; $value: RawValue };
type Group = Record<string, Token>;

const semantic = tokens.semantic as unknown as Group;
const primitives = tokens.primitives as unknown as Group;

const refName = (v: string) => v.replace(/^\{\w+\.|\}$/g, '');

function hexOf(value: RawValue): string {
  if (typeof value === 'string') {
    const target = primitives[refName(value)] ?? semantic[refName(value)];
    return target ? hexOf(target.$value) : value;
  }
  return value.alpha === 1 ? value.hex : `${value.hex} ${+(value.alpha * 100).toFixed(1)}%`;
}

/** Click to copy the token name. */
function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(text);
      setTimeout(() => setCopied((c) => (c === text ? null : c)), 1200);
    });
  };
  return { copied, copy };
}

function Swatch({ name, large }: { name: string; large?: boolean }) {
  return (
    // Docs-only exception to the no-inline-style rule: the swatch reads the token's own CSS variable.
    <span
      className={
        (large ? 'h-14 w-full rounded-md ' : 'size-10 shrink-0 rounded-md ') +
        'block border border-cs-border-default'
      }
      style={{ background: `var(--color-${name})` }}
    />
  );
}

// ---------------------------------------------------------------- semantic

const BASE = ['background', 'foreground', 'border'];
/** Groups left off the homepage. The tokens still exist in colors.css. */
const HIDDEN = ['brand'];
const GROUP_NOTES: Record<string, string> = {
  base: 'Page surfaces, body text and borders.',
  accent: 'Blue accent for links, focus and selection.',
  primary: 'Navy. Main actions.',
  secondary: 'Secondary actions.',
  ghost: 'Low-emphasis actions.',
  outline: 'Bordered neutral actions. Figma names kept as-is (forground, diabled).',
  success: 'Positive status.',
  warning: 'Needs attention.',
  danger: 'Errors and destructive actions.',
  info: 'Neutral information.',
  discovery: 'New or highlighted features.',
  inuse: 'Occupied or in-use state.',
};

function semanticGroups() {
  const groups = new Map<string, string[]>();
  for (const name of Object.keys(semantic)) {
    const part = name.split('-')[1];
    const key = BASE.includes(part) ? 'base' : part;
    groups.set(key, [...(groups.get(key) ?? []), name]);
  }
  return [...groups].filter(([key]) => !HIDDEN.includes(key));
}

export function SemanticColors() {
  const { copied, copy } = useCopy();
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      {semanticGroups().map(([group, names]) => (
        <div key={group} className="rounded-lg border border-cs-border-default p-4">
          <div className="text-base font-semibold text-cs-foreground-default capitalize">{group}</div>
          <p className="mt-1 text-xs text-cs-foreground-muted">{GROUP_NOTES[group]}</p>
          <ul className="mt-3 space-y-2">
            {names.map((name) => {
              const v = semantic[name].$value;
              return (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => copy(name)}
                    title="Copy token name"
                    className="flex w-full items-center gap-3 rounded-md p-1 text-left hover:bg-cs-background-muted"
                  >
                    <Swatch name={name} />
                    <span className="min-w-0">
                      <span className="block truncate font-mono text-xs text-cs-foreground-default">
                        {copied === name ? 'Copied' : name}
                      </span>
                      <span className="block truncate font-mono text-xs text-cs-foreground-muted">
                        {typeof v === 'string' ? `${refName(v)} · ${hexOf(v)}` : hexOf(v)}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

// -------------------------------------------------------------- primitives

function primitiveRamps() {
  const ramps = new Map<string, string[]>();
  for (const name of Object.keys(primitives)) {
    const key = name.startsWith('alpha-') ? 'alpha' : name.split('-')[1];
    ramps.set(key, [...(ramps.get(key) ?? []), name]);
  }
  return [...ramps];
}

export function PrimitiveColors() {
  const { copied, copy } = useCopy();
  return (
    <div className="space-y-5">
      {primitiveRamps().map(([ramp, names]) => (
        <div key={ramp}>
          <div className="mb-2 text-sm font-semibold text-cs-foreground-default capitalize">{ramp}</div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
            {names.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => copy(name)}
                title={`Copy ${name}`}
                className="min-w-0 rounded-md text-left"
              >
                <Swatch name={name} large />
                <span className="mt-1 block truncate font-mono text-xs text-cs-foreground-default">
                  {copied === name ? 'Copied' : name.replace(/^cs-[a-z]+-|^alpha-/, '')}
                </span>
                <span className="block truncate font-mono text-xs text-cs-foreground-muted">
                  {ramp === 'alpha' ? hexOf(primitives[name].$value).split(' ')[1] ?? '100%' : hexOf(primitives[name].$value)}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ColorTokens() {
  return (
    <>
      <SubHeading>Semantic: use these in components</SubHeading>
      <SemanticColors />
      <SubHeading>Primitives: semantic layer and charts only</SubHeading>
      <PrimitiveColors />
    </>
  );
}

export const colorCounts = {
  semantic: semanticGroups().reduce((n, [, names]) => n + names.length, 0),
  primitives: Object.keys(primitives).length,
};
