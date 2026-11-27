import type { ReactNode } from 'react';

import { Badge } from '@ui/components/primitives/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

export interface QuestionCardProps {
  readonly title: string;
  readonly description?: string;
  readonly confidence?: number;
  readonly evidence?: ReactNode;
  readonly children: ReactNode;
}

export function QuestionCard({
  title,
  description,
  confidence,
  evidence,
  children,
}: QuestionCardProps): JSX.Element {
  const confidencePct =
    typeof confidence === 'number' ? Math.round(confidence * 100) : null;

  const badgeVariant =
    confidencePct === null
      ? 'secondary'
      : confidencePct >= 85
        ? 'success'
        : confidencePct >= 50
          ? 'warning'
          : 'destructive';

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {description ? (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {confidencePct !== null ? (
          <Badge variant={badgeVariant} aria-label={`Confidence ${confidencePct}%`}>
            {confidencePct}% confident
          </Badge>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-3">
        {evidence ? <div className="text-sm">{evidence}</div> : null}
        <div>{children}</div>
      </CardContent>
    </Card>
  );
}