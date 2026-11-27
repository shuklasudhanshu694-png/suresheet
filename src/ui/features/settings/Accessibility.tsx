import { useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useUiStore } from '@store/uiStore';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';
import { Checkbox } from '@ui/components/primitives/Checkbox';
import { Label } from '@ui/components/primitives/Label';

export function Accessibility(): JSX.Element {
  const navigate = useNavigate();
  const colorBlindMode = useUiStore((s) => s.colorBlindMode);
  const setColorBlindMode = useUiStore((s) => s.setColorBlindMode);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);

  return (
    <WizardLayout
      step="onboarding"
      title="Accessibility"
      description="Visual and interaction preferences."
      footer={<Button variant="outline" onClick={() => navigate('/')}>Home</Button>}
    >
      <Card>
        <CardHeader><CardTitle className="text-base">Color & contrast</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3">
            <Checkbox
              id="cb-mode"
              checked={colorBlindMode}
              onCheckedChange={(v) => setColorBlindMode(v === true)}
            />
            <div>
              <Label htmlFor="cb-mode" className="text-sm font-medium">
                Color-blind safe palette
              </Label>
              <p className="text-xs text-muted-foreground">
                Replaces red/green with blue/orange and uses pattern hints. Applied to charts,
                formatting rules, and status badges.
              </p>
            </div>
          </div>

          <div className="border-t pt-3">
            <p className="text-sm font-medium">Theme</p>
            <div className="mt-2 flex gap-2">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <Button
                  key={t}
                  size="sm"
                  variant={theme === t ? 'default' : 'outline'}
                  onClick={() => setTheme(t)}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Keyboard & motion</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>All actions are reachable by keyboard. Focus rings are always visible.</p>
          <p>Motion respects <code className="rounded bg-muted px-1">prefers-reduced-motion</code>.</p>
          <p>Skip-to-content link appears on first Tab.</p>
        </CardContent>
      </Card>
    </WizardLayout>
  );
}