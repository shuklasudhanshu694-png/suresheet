import { NavLink } from 'react-router-dom';

import { WIZARD_STEPS, type WizardStepId } from '@app/config';
import { t } from '@lib/locale';
import { cn } from '@ui/components/primitives/utils';

export interface StepBarProps {
  readonly currentStep: WizardStepId;
}

export function StepBar({ currentStep }: StepBarProps): JSX.Element {
  const currentIndex = WIZARD_STEPS.findIndex((s) => s.id === currentStep);

  return (
    <nav
      aria-label="Wizard progress"
      className="flex w-full overflow-x-auto border-b border-border/40 bg-background/50 px-4 py-2.5 backdrop-blur scrollbar-none"
    >
      <ol className="flex items-center gap-1 text-xs">
        {WIZARD_STEPS.map((step, index) => {
          const isDone = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isFuture = index > currentIndex;

          return (
            <li key={step.id} className="flex items-center">
              {index > 0 ? (
                <span aria-hidden="true" className="mx-1.5 text-muted-foreground/40">
                  ›
                </span>
              ) : null}
              <NavLink
                to={step.path}
                aria-current={isCurrent ? 'step' : undefined}
                aria-disabled={isFuture}
                onClick={(e) => {
                  if (isFuture) e.preventDefault();
                }}
                className={cn(
                  'flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 transition-all',
                  isCurrent &&
                    'bg-primary text-primary-foreground shadow-md shadow-primary/25',
                  isDone && 'text-foreground hover:bg-accent',
                  isFuture && 'cursor-not-allowed text-muted-foreground/50',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'inline-flex h-4 w-4 items-center justify-center rounded-full text-2xs font-semibold',
                    isCurrent && 'bg-primary-foreground text-primary',
                    isDone && 'bg-success text-success-foreground',
                    isFuture && 'bg-muted text-muted-foreground',
                  )}
                >
                  {index + 1}
                </span>
                <span>{t(`nav.${step.id}`, step.label)}</span>
              </NavLink>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
