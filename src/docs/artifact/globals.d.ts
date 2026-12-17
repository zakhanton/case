/** Injected by scripts/build-artifact.mjs. */
/** `url`: the artifact's claude.ai link, for links that open a view in a new tab. */
declare const __ARTIFACT_SOURCE__: { repo: string; commit: string; date: string; url: string };

/** Props of each library component, from react-docgen-typescript in scripts/build-artifact.mjs. */
declare const __COMPONENT_DOCS__: Record<
  string,
  {
    name: string;
    required: boolean;
    description: string;
    type: string;
    values?: string[];
    defaultValue?: string;
  }[]
>;
