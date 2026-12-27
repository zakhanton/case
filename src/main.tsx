import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import { AlertStation } from './pages';

// The portal. Its first page; routing between pages comes with the next ones.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="h-screen w-full">
      <AlertStation />
    </div>
  </StrictMode>,
);
