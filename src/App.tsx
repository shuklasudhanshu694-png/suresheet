import { BrowserRouter } from 'react-router-dom';

import { AppRoutes } from './router';

import { ErrorBoundary } from '@app/providers/ErrorBoundary';
import { StoreProvider } from '@app/providers/StoreProvider';
import { ThemeProvider } from '@app/providers/ThemeProvider';
import { ToastProvider } from '@app/providers/ToastProvider';
import { WorkerProvider } from '@app/providers/WorkerProvider';

export default function App(): JSX.Element {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <StoreProvider>
          <WorkerProvider>
            <ToastProvider>
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </ToastProvider>
          </WorkerProvider>
        </StoreProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
