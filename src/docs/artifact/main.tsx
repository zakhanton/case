// Entry for the Claude artifact copy of Storybook: the homepage plus a page
// per component (ComponentPage), with a Storybook-like sidebar.
// Built by `npm run artifact` (scripts/build-artifact.mjs). Do not edit the
// generated HTML: change the repo and rebuild.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import clsx from "clsx";
import "../../styles/index.css";
import { Homepage } from "../home/Homepage";
import { artifactHref } from "../home/registry";
import { ComponentPage, componentDocs } from "./ComponentPage";

const source = __ARTIFACT_SOURCE__;

/** The component named by the hash (#/components/badge), or undefined for the homepage. */
function useRoute() {
  const read = () => {
    const h = window.location.hash;
    return componentDocs.find((d) => artifactHref(d.name) === h);
  };
  const [doc, setDoc] = useState(read);
  useEffect(() => {
    const onHash = () => {
      setDoc(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  return doc;
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: string;
}) {
  return (
    <a
      href={href}
      aria-current={active ? "page" : undefined}
      className={clsx(
        "block rounded-sm px-l py-s text-body-m no-underline transition-colors",
        active
          ? "bg-accent-muted font-medium text-on-accent-muted"
          : "text-on-surface hover:bg-surface-muted",
      )}
    >
      {children}
    </a>
  );
}

function App() {
  const doc = useRoute();
  return (
    <div className="min-h-screen bg-surface font-sans text-on-surface">
      <p className="border-b border-line bg-surface-muted px-4 py-2 text-body-s text-on-surface-muted sm:px-8">
        Preview generated from <span className="font-mono">{source.repo}</span>{" "}
        at <span className="font-mono">{source.commit}</span> on {source.date}.
        Comment here to request a change; it is made in the repo and this page
        is rebuilt from it.
      </p>
      <div className="flex flex-col md:flex-row">
        <nav
          aria-label="Pages"
          className="shrink-0 border-b border-line p-4 md:sticky md:top-0 md:h-screen md:w-56 md:overflow-y-auto md:border-r md:border-b-0"
        >
          <NavLink href="#" active={!doc}>
            Introduction
          </NavLink>
          <p className="mt-4 mb-1 px-l text-caps text-on-surface-muted">
            Components
          </p>
          {componentDocs.map((d) => (
            <NavLink
              key={d.name}
              href={artifactHref(d.name)}
              active={d === doc}
            >
              {d.name}
            </NavLink>
          ))}
        </nav>
        <main className="min-w-0 flex-1 px-4 py-10 sm:px-8">
          <div className="mx-auto max-w-6xl">
            {doc ? <ComponentPage doc={doc} /> : <Homepage />}
          </div>
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
