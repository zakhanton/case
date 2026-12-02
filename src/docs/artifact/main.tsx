// Entry for the Claude artifact copy of the Storybook homepage.
// Built by `npm run artifact` (scripts/build-artifact.mjs). Do not edit the
// generated HTML: change the homepage in src/docs/home and rebuild.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../../styles/index.css';
import { Homepage } from '../home/Homepage';

const source = __ARTIFACT_SOURCE__;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="min-h-screen bg-cs-background-default">
      <p className="border-b border-cs-border-default bg-cs-background-muted px-4 py-2 text-xs text-cs-foreground-muted sm:px-8">
        Generated from <span className="font-mono">{source.repo}</span> at{' '}
        <span className="font-mono">{source.commit}</span> on {source.date}. Comment here to
        request a change; it is made in the repo and this page is rebuilt from it.
      </p>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-8">
        <Homepage />
      </main>
    </div>
  </StrictMode>,
);
