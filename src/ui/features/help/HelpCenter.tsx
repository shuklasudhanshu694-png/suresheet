import { WizardLayout } from '@app/layouts/WizardLayout';

export function HelpCenter(): JSX.Element {
  return (
    <WizardLayout
      step="onboarding"
      title="Help"
      description="How SheetSure works and why it never guesses."
    >
      <section className="space-y-2 text-sm">
        <h2 className="text-base font-semibold">How SheetSure works</h2>
        <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
          <li>You upload a file. It is parsed in your browser — never uploaded.</li>
          <li>SheetSure proposes what each column means.</li>
          <li>You confirm or correct every ambiguous choice.</li>
          <li>Only then does SheetSure run the fixed rules.</li>
          <li>You download a workbook with cleaned data, summary, audit, and README.</li>
        </ol>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-base font-semibold">Why no AI?</h2>
        <p className="text-muted-foreground">
          AI models can hallucinate. SheetSure uses fixed rules only. When a rule cannot be
          applied with certainty, SheetSure stops and asks you.
        </p>
      </section>

      <section className="space-y-2 text-sm">
        <h2 className="text-base font-semibold">Privacy</h2>
        <p className="text-muted-foreground">
          Your file never leaves your device. There is no server, no telemetry, and no AI service.
          See <a className="underline" href="/privacy.html">the privacy page</a> for details.
        </p>
      </section>
    </WizardLayout>
  );
}