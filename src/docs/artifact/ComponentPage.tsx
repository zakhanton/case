// A component's page in the artifact, laid out like its Storybook docs page
// (.storybook/preview.tsx): title, live playground with controls, the spec,
// then every story. Built from the same *.stories.tsx and *.spec.md files, so
// a draft can be reviewed here before it reaches Storybook.
import {
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { Icon } from "../../components/Icon";
import { specDescription } from "../spec";
import { Markdown } from "./Markdown";

/** Storybook decorator: wraps the story, e.g. `templateFrame`. */
type Decorator = (
  Story: () => ReactNode,
  context: StoryContext,
) => ReactNode;
/** What renders and decorators get: args, and where the story is shown, as in Storybook. */
interface StoryContext {
  args: Record<string, unknown>;
  /** "docs" on a component page, "story" in the fullscreen view (like Storybook's canvas). */
  viewMode: "docs" | "story";
}

interface StoryMeta {
  title?: string;
  component?: ComponentType<Record<string, unknown>>;
  args?: Record<string, unknown>;
  argTypes?: Record<string, { control?: unknown; options?: unknown[] }>;
  /** Default render for stories without their own, as in Storybook. */
  render?: (args: Record<string, unknown>, context: unknown) => ReactNode;
  decorators?: Decorator[];
}
interface Story {
  name?: string;
  args?: Record<string, unknown>;
  render?: (args: Record<string, unknown>, context: unknown) => ReactNode;
  decorators?: Decorator[];
}
type StoriesModule = { default: StoryMeta } & Record<string, unknown>;

const storyModules = import.meta.glob(["../../components/*/*.stories.tsx", "../../templates/*/*.stories.tsx", "../../pages/*/*.stories.tsx"], {
  eager: true,
}) as Record<string, StoriesModule>;
const specs = import.meta.glob(["../../components/*/*.spec.md", "../../templates/*/*.spec.md", "../../pages/*/*.spec.md"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

// Story export names in source order, as Storybook lists them (module
// namespace objects are sorted alphabetically).
const storySources = import.meta.glob(["../../components/*/*.stories.tsx", "../../templates/*/*.stories.tsx", "../../pages/*/*.stories.tsx"], {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;
const exportOrder = (path: string) =>
  [...(storySources[path] ?? "").matchAll(/^export const (\w+)/gm)].map(
    (m) => m[1],
  );

/** Folder name of a component file path. */
const folder = (path: string) => path.split("/").at(-2) ?? path;

/** Sidebar section of a file path: library components, page templates or portal pages. */
const sectionOf = (path: string): DocSection =>
  path.includes("/pages/") ? "Pages" : path.includes("/templates/") ? "Templates" : "Components";

export type DocSection = "Components" | "Templates" | "Pages";

export interface ComponentDoc {
  name: string;
  section: DocSection;
  meta: StoryMeta;
  stories: { id: string; name: string; story: Story }[];
  spec: string;
}

/** Same as Storybook: "InteractiveCounter" -> "Interactive Counter". */
const startCase = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1 $2");

export const componentDocs: ComponentDoc[] = Object.entries(storyModules)
  .map(([path, mod]) => {
    const name = folder(path);
    const specPath = Object.keys(specs).find((p) => folder(p) === name);
    return {
      name,
      section: sectionOf(path),
      meta: mod.default,
      stories: Object.entries(mod)
        .filter(([key]) => key !== "default" && key !== "__namedExportsOrder")
        .sort(
          ([a], [b]) =>
            exportOrder(path).indexOf(a) - exportOrder(path).indexOf(b),
        )
        .map(([id, story]) => ({
          id,
          name: (story as Story).name ?? startCase(id),
          story: story as Story,
        })),
      spec: specPath ? specs[specPath] : "",
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const kebab = (s: string) =>
  s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/**
 * Fullscreen view of a story: a plain #name (the only kind of hash the
 * artifact's claude.ai URL passes to the page), like Storybook's story id:
 * #templates-app-shell--default.
 */
export const storyHash = (doc: ComponentDoc, id: string) =>
  `#${doc.section.toLowerCase()}-${kebab(doc.name)}--${kebab(id)}`;

/** Renders a story with its decorators (story's inside, meta's outside), as Storybook does. */
export function renderStory(
  doc: ComponentDoc,
  story: Story,
  args: Record<string, unknown>,
  viewMode: StoryContext["viewMode"] = "docs",
) {
  const context: StoryContext = { args, viewMode };
  const base = () => {
    const render = story.render ?? doc.meta.render;
    if (render) return render(args, context);
    const Component = doc.meta.component;
    return Component ? <Component {...args} /> : null;
  };
  const decorators = [...(story.decorators ?? []), ...(doc.meta.decorators ?? [])];
  return decorators.reduce<() => ReactNode>(
    (inner, decorate) => () => decorate(inner, context),
    base,
  )();
}

const toolClass =
  "inline-flex h-height1-5 items-center gap-s rounded-md border border-line bg-surface px-m text-body-s font-medium text-on-surface no-underline hover:bg-surface-muted";

/**
 * Template and page stories only: open the story fullscreen, in a new tab (the
 * artifact's link with the story's hash, like Storybook's "Open canvas in new
 * tab") or on this page (browser fullscreen).
 */
function FullscreenTools({
  doc,
  id,
  onFullscreen,
}: {
  doc: ComponentDoc;
  id: string;
  onFullscreen: () => void;
}) {
  if (doc.section === "Components") return null;
  return (
    <div className="mb-s flex justify-end gap-s">
      <a
        href={`${__ARTIFACT_SOURCE__.url}${storyHash(doc, id)}`}
        target="_blank"
        rel="noopener"
        className={toolClass}
      >
        <Icon name="out" />
        Open in New Tab
      </a>
      <button type="button" onClick={onFullscreen} className={toolClass}>
        <Icon name="full" />
        Fullscreen
      </button>
    </div>
  );
}

/** A story alone, filling the viewport: the new-tab view and the in-page fullscreen. */
export function FullscreenStory({
  doc,
  story,
  args,
}: {
  doc: ComponentDoc;
  story: Story;
  args?: Record<string, unknown>;
}) {
  return (
    <div className="h-screen w-full overflow-hidden bg-surface font-sans text-on-surface">
      {renderStory(doc, story, { ...doc.meta.args, ...story.args, ...args }, "story")}
    </div>
  );
}

/**
 * In-page fullscreen: browser fullscreen (requested in the click handler, as
 * the viewer's frame requires) over a fixed layer with the story. Where the
 * frame refuses fullscreen, the layer alone covers the page, with an Exit
 * button. Esc closes either.
 */
function useFullscreen() {
  const [shown, setShown] = useState<{ story: Story; args: Record<string, unknown> } | null>(null);
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    if (!shown) return;
    const onChange = () => {
      if (!document.fullscreenElement) setShown(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShown(null);
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("keydown", onKey);
    };
  }, [shown]);
  const open = (story: Story, args: Record<string, unknown>) => {
    setShown({ story, args });
    setRefused(false);
    try {
      const req = document.documentElement.requestFullscreen?.();
      if (!req) setRefused(true);
      else req.catch(() => setRefused(true));
    } catch {
      setRefused(true);
    }
  };
  const close = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    setShown(null);
  };
  return { shown, refused, open, close };
}

function FullscreenLayer({
  doc,
  fullscreen,
}: {
  doc: ComponentDoc;
  fullscreen: ReturnType<typeof useFullscreen>;
}) {
  const { shown, refused, close } = fullscreen;
  if (!shown) return null;
  return (
    <div className="fixed inset-0 z-50">
      <FullscreenStory doc={doc} story={shown.story} args={shown.args} />
      {refused && (
        <button
          type="button"
          onClick={close}
          className={`${toolClass} fixed right-xxl bottom-xxl shadow-lg`}
        >
          <Icon name="close-round" />
          Exit Fullscreen
        </button>
      )}
    </div>
  );
}

function Canvas({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-md border border-line bg-surface p-8 shadow-sm">
      {children}
    </div>
  );
}

const inputClass =
  "h-height2 w-full rounded-sm border border-line bg-surface px-l text-body-m text-on-surface focus:outline-2 focus:outline-line-accent";

function Control({
  prop,
  options,
  value,
  onChange,
}: {
  prop: (typeof __COMPONENT_DOCS__)[string][number];
  options?: unknown[];
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const values =
    options ?? prop.values?.map((v) => (/^\d+$/.test(v) ? Number(v) : v));
  if (values) {
    const radio = values.length <= 6;
    if (radio)
      return (
        <div className="flex flex-wrap gap-x-xl gap-y-s">
          {values.map((v) => (
            <label
              key={String(v)}
              className="flex items-center gap-s text-body-m"
            >
              <input
                type="radio"
                name={prop.name}
                checked={value === v}
                onChange={() => onChange(v)}
                className="accent-accent"
              />
              {String(v)}
            </label>
          ))}
        </div>
      );
    return (
      <select
        value={value === undefined ? "" : String(value)}
        onChange={(e) =>
          onChange(e.target.value === "" ? undefined : e.target.value)
        }
        className={inputClass}
      >
        {!prop.required && <option value="">—</option>}
        {values.map((v) => (
          <option key={String(v)} value={String(v)}>
            {String(v)}
          </option>
        ))}
      </select>
    );
  }
  if (prop.type === "boolean")
    return (
      <input
        type="checkbox"
        checked={Boolean(value)}
        onChange={(e) => onChange(e.target.checked)}
        className="size-height1 accent-accent"
      />
    );
  if (
    /string|number|IconName/.test(prop.type) &&
    !/ReactNode|=>|Handler/.test(prop.type)
  )
    return (
      <input
        type="text"
        value={value === undefined ? "" : String(value)}
        placeholder={
          prop.type.includes("IconName") ? "Icon name, e.g. search" : undefined
        }
        onChange={(e) =>
          onChange(e.target.value === "" ? undefined : e.target.value)
        }
        className={inputClass}
      />
    );
  return <span className="text-body-s text-on-surface-muted">—</span>;
}

/** Storybook's Primary + Controls blocks: first story, editable through a props table. */
function Playground({
  doc,
  onFullscreen,
}: {
  doc: ComponentDoc;
  onFullscreen: (story: Story, args: Record<string, unknown>) => void;
}) {
  const first = doc.stories[0];
  const props = __COMPONENT_DOCS__[doc.name] ?? [];
  const initial = { ...doc.meta.args, ...first?.story.args };
  const [args, setArgs] = useState<Record<string, unknown>>(initial);
  if (!first) return null;

  return (
    <>
      <FullscreenTools
        doc={doc}
        id={first.id}
        onFullscreen={() => onFullscreen(first.story, args)}
      />
      <Canvas>{renderStory(doc, first.story, args)}</Canvas>
      {props.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-md border border-line">
          <table className="w-full border-collapse text-left text-body-m">
            <thead className="bg-surface-muted">
              <tr>
                {["Name", "Description", "Default", "Control"].map((h) => (
                  <th
                    key={h}
                    className="border-b border-line px-3 py-2 text-body-s font-medium text-on-surface-muted"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {props.map((p) => (
                <tr key={p.name}>
                  <td className="border-b border-line px-3 py-2 align-top font-mono text-body-s font-medium">
                    {p.name}
                    {p.required && (
                      <span className="text-on-surface-danger">*</span>
                    )}
                  </td>
                  <td className="border-b border-line px-3 py-2 align-top">
                    {p.description && (
                      <p className="text-body-m text-on-surface">
                        {/* `code` spans in JSDoc, like the spec */}
                        {p.description.split(/`([^`]+)`/).map((part, i) =>
                          i % 2 ? (
                            <code key={i} className="font-mono text-body-s">
                              {part}
                            </code>
                          ) : (
                            part
                          ),
                        )}
                      </p>
                    )}
                    <code className="mt-1 inline-block rounded-sm bg-surface-muted px-1 font-mono text-body-s text-on-surface-muted">
                      {p.type}
                    </code>
                  </td>
                  <td className="border-b border-line px-3 py-2 align-top font-mono text-body-s text-on-surface-muted">
                    {p.defaultValue ?? "—"}
                  </td>
                  <td className="w-1/3 border-b border-line px-3 py-2 align-top">
                    <Control
                      prop={p}
                      options={doc.meta.argTypes?.[p.name]?.options}
                      value={args[p.name]}
                      onChange={(v) => setArgs((a) => ({ ...a, [p.name]: v }))}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function ComponentPage({ doc }: { doc: ComponentDoc }) {
  const baseArgs = doc.meta.args ?? {};
  const fullscreen = useFullscreen();
  return (
    <article className="font-sans text-on-surface">
      <FullscreenLayer doc={doc} fullscreen={fullscreen} />
      <p className="text-body-m font-medium text-on-surface-muted">
        {doc.section}
      </p>
      <h1 className="mt-2 text-h1">{doc.name}</h1>

      <div className="mt-8">
        {/* key resets the controls when moving between components */}
        <Playground
          key={doc.name}
          doc={doc}
          onFullscreen={fullscreen.open}
        />
      </div>

      {doc.spec && (
        <div className="mt-6">
          <Markdown>{specDescription(doc.spec)}</Markdown>
        </div>
      )}

      <h2 className="mt-12 text-h3">Examples</h2>
      {doc.stories.map(({ id, name, story }) => (
        <section key={id} id={`story-${id}`} className="mt-8">
          <h3 className="mb-3 text-h5">{name}</h3>
          <FullscreenTools
            doc={doc}
            id={id}
            onFullscreen={() =>
              fullscreen.open(story, { ...baseArgs, ...story.args })
            }
          />
          <Canvas>
            {renderStory(doc, story, { ...baseArgs, ...story.args })}
          </Canvas>
        </section>
      ))}
    </article>
  );
}
