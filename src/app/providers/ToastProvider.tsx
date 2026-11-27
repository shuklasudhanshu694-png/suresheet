import * as Toast from '@radix-ui/react-toast';
import { X } from 'lucide-react';
import { create } from 'zustand';

import { cn } from '@ui/components/primitives/utils';

/**
 * Toast system — Zustand-backed queue rendered through Radix Toast.
 * `useToast()` is the public API; do not reach into the store directly.
 */

export type ToastVariant = 'default' | 'success' | 'destructive' | 'warning';

export interface ToastItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly variant: ToastVariant;
  readonly durationMs: number;
}

interface ToastStore {
  readonly items: ReadonlyArray<ToastItem>;
  show: (input: Omit<ToastItem, 'id'>) => string;
  dismiss: (id: string) => void;
}

const variantClasses: Record<ToastVariant, string> = {
  default: 'border-border bg-popover text-popover-foreground',
  success: 'border-success bg-success text-success-foreground',
  destructive: 'border-destructive bg-destructive text-destructive-foreground',
  warning: 'border-warning bg-warning text-warning-foreground',
};

export const useToastStore = create<ToastStore>()((set) => ({
  items: [],
  show: (input) => {
    const id = crypto.randomUUID();
    set((s) => ({ items: [...s.items, { ...input, id }] }));
    window.setTimeout(() => {
      set((s) => ({ items: s.items.filter((x) => x.id !== id) }));
    }, input.durationMs);
    return id;
  },
  dismiss: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
}));

export interface ToastApi {
  show: (title: string, description?: string, variant?: ToastVariant) => string;
  success: (title: string, description?: string) => string;
  error: (title: string, description?: string) => string;
  warning: (title: string, description?: string) => string;
  dismiss: (id: string) => void;
}

export function useToast(): ToastApi {
  const showRaw = useToastStore((s) => s.show);
  const dismiss = useToastStore((s) => s.dismiss);

  return {
    show: (title, description, variant = 'default') =>
      showRaw({ title, description, variant, durationMs: 5000 }),
    success: (title, description) =>
      showRaw({ title, description, variant: 'success', durationMs: 4000 }),
    error: (title, description) =>
      showRaw({ title, description, variant: 'destructive', durationMs: 7000 }),
    warning: (title, description) =>
      showRaw({ title, description, variant: 'warning', durationMs: 6000 }),
    dismiss,
  };
}

export function ToastProvider({ children }: { readonly children: React.ReactNode }): JSX.Element {
  const items = useToastStore((s) => s.items);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <Toast.Provider swipeDirection="right">
      {children}
      {items.map((item) => (
        <Toast.Root
          key={item.id}
          duration={item.durationMs}
          className={cn(
            'pointer-events-auto flex w-full items-start gap-3 rounded-md border p-4 shadow-lg',
            'data-[state=open]:animate-slide-up data-[state=closed]:animate-fade-in',
            variantClasses[item.variant],
          )}
          onOpenChange={(open) => {
            if (!open) dismiss(item.id);
          }}
        >
          <div className="flex-1">
            <Toast.Title className="text-sm font-semibold">{item.title}</Toast.Title>
            {item.description ? (
              <Toast.Description className="mt-1 text-xs opacity-90">
                {item.description}
              </Toast.Description>
            ) : null}
          </div>
          <Toast.Close
            aria-label="Dismiss"
            className="rounded opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
          >
            <X className="h-4 w-4" />
          </Toast.Close>
        </Toast.Root>
      ))}
      <Toast.Viewport className="fixed bottom-0 right-0 z-[100] flex w-full max-w-sm flex-col-reverse gap-2 p-4 outline-none sm:bottom-4 sm:right-4" />
    </Toast.Provider>
  );
}