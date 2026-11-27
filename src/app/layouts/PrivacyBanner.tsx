import { ShieldCheck, X } from 'lucide-react';

import { t } from '@lib/locale';
import { useUiStore } from '@store/uiStore';
import { Button } from '@ui/components/primitives/Button';

/**
 * Top-of-app privacy reminder. Dismissed state persists via uiStore.
 * Reappears if the user clears storage (intentional).
 */
export function PrivacyBanner(): JSX.Element | null {
  const dismissed = useUiStore((s) => s.privacyBannerDismissed);
  const dismiss = useUiStore((s) => s.dismissPrivacyBanner);

  if (dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-20 flex w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 items-start gap-3 rounded-lg border bg-card p-3 text-sm shadow-lg animate-slide-up sm:left-4 sm:translate-x-0"
    >
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
      <div className="flex-1">
        <p className="font-medium">{t('privacy.title')}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{t('privacy.body')}</p>
      </div>
      <Button variant="ghost" size="sm" onClick={dismiss} className="shrink-0">
        {t('privacy.dismiss')}
      </Button>
      <button
        type="button"
        aria-label="Dismiss privacy notice"
        className="absolute -right-2 -top-2 hidden rounded-full border bg-background p-1 shadow sm:block"
        onClick={dismiss}
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}