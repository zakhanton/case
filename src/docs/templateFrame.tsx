import type { ReactNode } from 'react';

/**
 * Storybook decorator for page templates and pages (meta `decorators`): gives the template a height to fill.
 * On a docs page (and in the artifact's examples) it is `height50` (800px) so a story stays on screen;
 * on its own canvas (Storybook "Open canvas in new tab", the artifact's fullscreen view) it is the whole
 * viewport, `h-screen` by `w-full`, together with `layout: 'fullscreen'`.
 */
export function templateFrame(Story: () => ReactNode, context: { viewMode?: string }) {
  return <div className={context.viewMode === 'docs' ? 'h-height50' : 'h-screen w-full'}>{Story()}</div>;
}
