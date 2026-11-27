import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import type { Locale } from '@lib/locale';

export type Theme = 'light' | 'dark' | 'system';

export interface UiState {
  readonly theme: Theme;
  readonly colorBlindMode: boolean;
  readonly sidebarOpen: boolean;
  readonly privacyBannerDismissed: boolean;
  readonly locale: Locale;

  setTheme: (theme: Theme) => void;
  toggleColorBlindMode: () => void;
  setColorBlindMode: (on: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
  dismissPrivacyBanner: () => void;
  setLocale: (locale: Locale) => void;
  reset: () => void;
}

const DEFAULT_STATE = {
  theme: 'system' as Theme,
  colorBlindMode: false,
  sidebarOpen: false,
  privacyBannerDismissed: false,
  locale: 'en' as Locale,
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,

      setTheme: (theme) => set({ theme }),
      toggleColorBlindMode: () => set((s) => ({ colorBlindMode: !s.colorBlindMode })),
      setColorBlindMode: (colorBlindMode) => set({ colorBlindMode }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      dismissPrivacyBanner: () => set({ privacyBannerDismissed: true }),
      setLocale: (locale) => set({ locale }),
      reset: () => set(DEFAULT_STATE),
    }),
    {
      name: 'sheetsure-ui',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: (state) => ({
        theme: state.theme,
        colorBlindMode: state.colorBlindMode,
        privacyBannerDismissed: state.privacyBannerDismissed,
        locale: state.locale,
      }),
    },
  ),
);