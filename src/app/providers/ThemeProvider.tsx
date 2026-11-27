import { useEffect, type ReactNode } from 'react';

import { logger } from '@lib/logger';
import { setLocale } from '@lib/locale';
import { useUiStore } from '@store/uiStore';

export function ThemeProvider({ children }: { readonly children: ReactNode }): JSX.Element {
  const theme = useUiStore((s) => s.theme);
  const colorBlindMode = useUiStore((s) => s.colorBlindMode);
  const locale = useUiStore((s) => s.locale);

  useEffect(() => {
    const root = document.documentElement;

    const apply = (): void => {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
      root.classList.toggle('dark', isDark);
      logger.debug('[theme] applied', { theme, isDark });
    };

    apply();

    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const onChange = (): void => apply();
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    return undefined;
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('color-blind', colorBlindMode);
  }, [colorBlindMode]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-contrast: more)');
    const apply = (): void => {
      document.documentElement.classList.toggle('high-contrast', mq.matches);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    setLocale(locale);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return <>{children}</>;
}
