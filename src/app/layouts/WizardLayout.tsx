import type { ReactNode } from 'react';

import { StepBar } from '@ui/components/layout/StepBar';

import type { WizardStepId } from '@app/config';

export interface WizardLayoutProps {
  readonly step: WizardStepId;
  readonly title: string;
  readonly description?: string;
  readonly children: ReactNode;
  readonly footer?: ReactNode;
}

/**
 * Content area for wizard screens. Renders step progress, title, body, footer actions.
 * Used inside a route so each wizard screen wraps its own content.
 */
export function WizardLayout({
  step,
  title,
  description,
  children,
  footer,
}: WizardLayoutProps): JSX.Element {
  return (
    <div className="flex flex-1 flex-col">
      <StepBar currentStep={step} />
      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-6 space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          {description ? (
            <p className="max-w-prose text-base text-muted-foreground">{description}</p>
          ) : null}
        </header>
        <div className="space-y-6">{children}</div>
      </div>
      {footer ? (
        <div className="sticky bottom-0 border-t bg-background/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-end gap-2">
            {footer}
          </div>
        </div>
      ) : null}
    </div>
  );
}