import type { ReactNode } from 'react';

export function Section({
  id,
  title,
  intro,
  placeholder,
  children,
}: {
  id: string;
  title: string;
  intro?: ReactNode;
  /** Marks values that are Tailwind defaults standing in for real sRE values. */
  placeholder?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-16">
      <h2 className="text-2xl font-semibold text-on-surface">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-sm text-on-surface-muted">{intro}</p>}
      {placeholder && (
        <p className="mt-4 rounded-md border border-line-warning bg-surface-warning px-4 py-3 text-sm text-on-surface">
          <span className="font-semibold">Placeholder.</span> {placeholder}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-8 mb-3 text-sm font-semibold tracking-wide text-on-surface-muted uppercase first:mt-0">
      {children}
    </h3>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-sm bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-on-surface">
      {children}
    </code>
  );
}

/** Closed-by-default block with a section-style heading, e.g. full token scales. */
export function Collapsible({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <details className="group mt-8">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold tracking-wide text-on-surface-muted uppercase">
        <span className="transition-transform group-open:rotate-90" aria-hidden>
          ▸
        </span>
        {title}
      </summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
