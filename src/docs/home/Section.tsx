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
    <section id={id} className="scroll-mt-6 border-t border-cs-border-default pt-10">
      <h2 className="text-2xl font-semibold text-cs-foreground-default">{title}</h2>
      {intro && <p className="mt-2 max-w-2xl text-sm text-cs-foreground-muted">{intro}</p>}
      {placeholder && (
        <p className="mt-4 rounded-md border border-cs-border-warning bg-cs-warning-background-default px-4 py-3 text-sm text-cs-foreground-default">
          <span className="font-semibold">Placeholder.</span> {placeholder}
        </p>
      )}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function SubHeading({ children }: { children: ReactNode }) {
  return (
    <h3 className="mt-8 mb-3 text-sm font-semibold tracking-wide text-cs-foreground-muted uppercase first:mt-0">
      {children}
    </h3>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-sm bg-cs-background-muted px-1.5 py-0.5 font-mono text-xs text-cs-foreground-default">
      {children}
    </code>
  );
}
