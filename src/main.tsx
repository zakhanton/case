import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import { Button } from './components';

// Placeholder app shell. The 10 portal pages will live under src/pages.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="p-8 flex flex-col gap-4 items-start">
      <h1 className="text-2xl font-semibold text-cs-foreground-default">sRE Portal</h1>
      <Button>Get started</Button>
    </main>
  </StrictMode>,
);
