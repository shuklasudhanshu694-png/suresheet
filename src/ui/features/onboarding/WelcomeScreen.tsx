import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useSessionStore } from '@store/sessionStore';
import { Button } from '@ui/components/primitives/Button';

import { PresetPicker } from './PresetPicker';

export function WelcomeScreen(): JSX.Element {
  const navigate = useNavigate();
  const presetId = useSessionStore((s) => s.presetId);
  const setPreset = useSessionStore((s) => s.setPreset);

  return (
    <WizardLayout
      step="onboarding"
      title="Welcome to SheetSure"
      footer={
        <Button
          size="lg"
          onClick={() => {
            setPreset(presetId);
            navigate('/upload');
          }}
        >
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      }
    >
      <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-cyan-500/10 p-6 shadow-card md:p-8">
        <div className="absolute right-4 top-4 opacity-20">
          <Sparkles className="h-20 w-20 text-primary" aria-hidden="true" />
        </div>
        <div className="relative space-y-3">
          <h2 className="gradient-text text-balance text-2xl font-bold tracking-tight md:text-3xl">
            Clean, analyze, and export Excel files in your browser.
          </h2>
          <p className="max-w-2xl text-base text-muted-foreground">
            Select a preset below to get started. Every column role and transformation is confirmed by you.
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-success/30 bg-success/5 p-4 text-sm shadow-sm">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
        <p>
          <strong>100% local processing.</strong> Your files never leave this device.
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Choose a preset</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pre-configures defaults for common file types, or choose <strong>Custom</strong>.
          </p>
        </div>
        <PresetPicker value={presetId} onChange={setPreset} />
      </div>
    </WizardLayout>
  );
}
