// Renders a *.spec.md file the way Storybook's Description block does,
// styled with design tokens.
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  h1: ({ children }) => (
    <h2 className="mt-10 mb-3 text-h3 text-on-surface">{children}</h2>
  ),
  h2: ({ children }) => (
    <h3 className="mt-10 mb-3 text-h4 text-on-surface">{children}</h3>
  ),
  h3: ({ children }) => (
    <h4 className="mt-8 mb-2 text-h5 text-on-surface">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="my-3 max-w-3xl text-body-m text-on-surface">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="my-3 max-w-3xl list-disc space-y-1 pl-6 text-body-m text-on-surface">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 max-w-3xl list-decimal space-y-1 pl-6 text-body-m text-on-surface">
      {children}
    </ol>
  ),
  a: ({ children, href }) => (
    <a href={href} className="text-on-surface-accent underline">
      {children}
    </a>
  ),
  strong: ({ children }) => <strong className="font-medium">{children}</strong>,
  code: ({ children }) =>
    String(children).includes("\n") ? (
      <code className="font-mono">{children}</code>
    ) : (
      <code className="rounded-sm bg-surface-muted px-1 py-0.5 font-mono text-body-s text-on-surface">
        {children}
      </code>
    ),
  pre: ({ children }) => (
    <pre className="my-4 overflow-x-auto rounded-md bg-surface-muted p-4 text-body-s">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto rounded-md border border-line">
      <table className="w-full border-collapse text-left text-body-m">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-surface-muted">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="border-b border-line px-3 py-2 text-body-s font-medium text-on-surface-muted">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-line px-3 py-2 align-top text-on-surface">
      {children}
    </td>
  ),
};

export function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {children}
    </ReactMarkdown>
  );
}
