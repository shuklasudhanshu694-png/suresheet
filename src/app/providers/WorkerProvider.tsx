import * as Comlink from 'comlink';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { logger } from '@lib/logger';
import type { ExcelWorkerApi } from '@workers/protocol';

import { APP } from '../config';

interface WorkerContextValue {
  readonly api: Comlink.Remote<ExcelWorkerApi> | null;
  readonly ready: boolean;
  readonly error: string | null;
}

const WorkerContext = createContext<WorkerContextValue>({
  api: null,
  ready: false,
  error: null,
});

export function WorkerProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const apiRef = useRef<Comlink.Remote<ExcelWorkerApi> | null>(null);

  useEffect(() => {
    let cancelled = false;

    try {
      const worker = new Worker(
        new URL('../../workers/excel.worker.ts', import.meta.url),
        { type: 'module', name: 'sheetsure-excel-worker' },
      );

      const api = Comlink.wrap<ExcelWorkerApi>(worker);

      workerRef.current = worker;
      apiRef.current = api;

      // Pass build-time constants from the main thread (where Vite's `define`
      // is reliably applied) into the worker, then ping.
      void (async () => {
        try {
          await api.init({ version: APP.version, buildTime: APP.buildTime });
          const res = await api.ping();
          if (cancelled) return;
          logger.info('[worker] ready', res);
          setReady(true);
        } catch (err) {
          if (cancelled) return;
          const message = err instanceof Error ? err.message : 'Worker failed to start';
          logger.error('[worker] init failed', { message });
          setError(message);
        }
      })();

      return () => {
        cancelled = true;
        worker.terminate();
        workerRef.current = null;
        apiRef.current = null;
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Worker construction failed';
      logger.error('[worker] construction failed', { message });
      setError(message);
      return undefined;
    }
  }, []);

  const value = useMemo<WorkerContextValue>(
    () => ({ api: apiRef.current, ready, error }),
    [ready, error],
  );

  return <WorkerContext.Provider value={value}>{children}</WorkerContext.Provider>;
}

export function useWorker(): WorkerContextValue {
  return useContext(WorkerContext);
}
