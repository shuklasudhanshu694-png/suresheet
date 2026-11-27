import {
  X,
  PlayCircle,
  UploadCloud,
  LayoutGrid,
  Columns3,
  AlertTriangle,
  Wrench,
  Eye,
  Download,
  Sparkles,
  Settings,
  HelpCircle,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { WIZARD_STEPS } from '@app/config';
import { t } from '@lib/locale';
import { useUiStore } from '@store/uiStore';
import { Button } from '@ui/components/primitives/Button';
import { cn } from '@ui/components/primitives/utils';

const STEP_ICONS: Record<string, typeof PlayCircle> = {
  onboarding: PlayCircle,
  upload: UploadCloud,
  structure: LayoutGrid,
  columns: Columns3,
  issues: AlertTriangle,
  tools: Wrench,
  preview: Eye,
  export: Download,
};

const SECONDARY = [
  { path: '/recipes', labelKey: 'nav.recipes', Icon: Sparkles },
  { path: '/settings', labelKey: 'nav.settings', Icon: Settings },
  { path: '/help', labelKey: 'nav.help', Icon: HelpCircle },
] as const;

function NavItem({
  to,
  label,
  Icon,
  onNavigate,
}: {
  readonly to: string;
  readonly label: string;
  readonly Icon: typeof PlayCircle;
  readonly onNavigate: () => void;
}): JSX.Element {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-all',
          isActive
            ? 'bg-primary/10 font-medium text-primary shadow-sm ring-1 ring-primary/20'
            : 'text-muted-foreground hover:bg-accent/60 hover:text-accent-foreground',
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  );
}

export function Sidebar(): JSX.Element {
  const open = useUiStore((s) => s.sidebarOpen);
  const setOpen = useUiStore((s) => s.setSidebarOpen);

  const close = (): void => setOpen(false);

  return (
    <>
      {open ? (
        <div
          className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm md:hidden"
          aria-hidden="true"
          onClick={close}
        />
      ) : null}

      <aside
        className={cn(
          'fixed left-0 top-14 z-40 flex h-[calc(100dvh-3.5rem)] w-64 shrink-0 flex-col gap-4 border-r bg-background p-4 md:sticky md:top-14 md:h-[calc(100dvh-3.5rem)] md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
        )}
        aria-label="Main navigation"
      >
        <div className="flex items-center justify-between md:hidden">
          <span className="text-sm font-semibold">Menu</span>
          <Button variant="ghost" size="icon" aria-label="Close menu" onClick={close}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav className="flex flex-col gap-1" aria-label="Workflow">
          <p className="px-3 pb-1 text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
            Workflow
          </p>
          {WIZARD_STEPS.map((step) => {
            const Icon = STEP_ICONS[step.id] ?? PlayCircle;
            return (
              <NavItem
                key={step.id}
                to={step.path}
                label={t(`nav.${step.id}`, step.label)}
                Icon={Icon}
                onNavigate={close}
              />
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-1">
          <p className="px-3 pb-1 text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
            More
          </p>
          {SECONDARY.map((item) => (
            <NavItem
              key={item.path}
              to={item.path}
              label={t(item.labelKey)}
              Icon={item.Icon}
              onNavigate={close}
            />
          ))}
        </div>
      </aside>
    </>
  );
}
