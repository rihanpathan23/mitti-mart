import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

function FoundationApp() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-sand-50 text-earth-900 p-6">
      <div className="max-w-xl w-full rounded-2xl border border-terracotta-100 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-600">
          MITTI MART • Phase 1 Foundation
        </p>
        <h1 className="mt-2 text-2xl font-bold text-earth-900">
          Mitti Se Bazaar Tak, Hunar Ki Pehchaan!
        </h1>
        <p className="mt-2 text-sm text-earth-900/75">
          Frontend foundation initialized with React, TypeScript, and Tailwind CSS v4.
        </p>
      </div>
    </main>
  );
}

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in document');
}

createRoot(rootElement).render(
  <StrictMode>
    <FoundationApp />
  </StrictMode>
);