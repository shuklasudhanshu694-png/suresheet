import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@ui/components/primitives/Dialog';

export interface RuleExplainerProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description: string;
  readonly body?: string;
}

export function RuleExplainer({
  open,
  onOpenChange,
  title,
  description,
  body,
}: RuleExplainerProps): JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {body ? <p className="text-sm text-muted-foreground">{body}</p> : null}
      </DialogContent>
    </Dialog>
  );
}