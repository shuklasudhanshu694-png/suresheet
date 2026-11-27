import { Component, type ErrorInfo, type ReactNode } from 'react';

import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

import { logger } from '@lib/logger';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
  readonly fallback?: (error: Error, reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  readonly error: Error | null;
}

/**
 * Top-level error boundary.
 * Catches render-time errors. Errors during async work must be handled by callers
 * (worker errors, tool errors) — the boundary cannot catch those by design.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    logger.error('[ui] crash caught by ErrorBoundary', {
      message: error.message,
      stack: error.stack,
      componentStack: info.componentStack,
    });
  }

  private readonly reset = (): void => {
    this.setState({ error: null });
  };

  override render(): ReactNode {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback(this.state.error, this.reset);
      return (
        <div className="flex min-h-[60vh] items-center justify-center p-6">
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Something went wrong</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-muted-foreground">
              <p>Your file is unchanged. You can safely reload and try again.</p>
              <p className="rounded bg-muted p-3 font-mono text-xs">
                {this.state.error.message}
              </p>
              <div className="flex gap-2">
                <Button onClick={this.reset}>Try again</Button>
                <Button variant="outline" onClick={() => window.location.reload()}>
                  Reload
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }
    return this.props.children;
  }
}