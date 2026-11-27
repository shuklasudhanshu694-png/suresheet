import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';

import App from './App';
import './ui/styles/globals.css';

/**
 * Register the service worker.
 * In dev this is a no-op; in production it enables offline use and installability.
 */
registerSW({
  immediate: true,
  onRegisteredSW(swUrl, registration) {
    if (!registration) return;
    // Poll for updates every 60 minutes.
    setInterval(
      () => {
        void registration.update();
      },
      60 * 60 * 1000,
    );
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.info(`[pwa] service worker registered: ${swUrl}`);
    }
  },
  onRegisterError(error) {
    // eslint-disable-next-line no-console
    console.error('[pwa] service worker registration failed', error);
  },
});

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);