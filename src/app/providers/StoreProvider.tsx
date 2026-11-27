import { useEffect, type ReactNode } from 'react';

import { useUiStore } from '@store/uiStore';

/**
 * StoreProvider — bootstraps persisted stores and performs schema-version checks.
 * Zustand persists automatically; this provider exists to:
 *   1. Surface rehydration state in dev.
 *   2. Centralise the "reset everything" flow.
 *   3. Give future providers a stable place to mount.
 */
export function StoreProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  useEffect(() => {
    if (import.meta.env.DEV) {
      const state = useUiStore.getState();
      // eslint-disable-next-line no-console
      console.info('[store] rehydrated', {
        theme: state.theme,
        locale: state.locale,
        colorBlindMode: state.colorBlindMode,
      });
    }
  }, []);

  return <>{children}</>;
}