import { useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { SUPPORTED_LOCALES, type Locale } from '@lib/locale';
import { useUiStore } from '@store/uiStore';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

export function Language(): JSX.Element {
  const navigate = useNavigate();
  const locale = useUiStore((s) => s.locale);
  const setLocale = useUiStore((s) => s.setLocale);

  return (
    <WizardLayout
      step="onboarding"
      title="Language"
      description="UI language. Header synonyms support English and Hindi regardless of UI language."
      footer={<Button variant="outline" onClick={() => navigate('/')}>Home</Button>}
    >
      <Card>
        <CardHeader><CardTitle className="text-base">Interface language</CardTitle></CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {SUPPORTED_LOCALES.map((l) => (
              <Button
                key={l.code}
                size="sm"
                variant={locale === l.code ? 'default' : 'outline'}
                onClick={() => setLocale(l.code as Locale)}
              >
                {l.label}
              </Button>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Header synonyms for both English and Hindi are always active — no switch needed.
          </p>
        </CardContent>
      </Card>
    </WizardLayout>
  );
}