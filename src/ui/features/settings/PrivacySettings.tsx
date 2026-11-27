import { Shield, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useToast } from '@app/providers/ToastProvider';
import { wipeAll } from '@store/persistence';
import { useRecipeStore } from '@store/recipeStore';
import { useSessionStore } from '@store/sessionStore';
import { useUiStore } from '@store/uiStore';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@ui/components/primitives/Dialog';
import { useNavigate } from 'react-router-dom';

export function PrivacySettings(): JSX.Element {
  const navigate = useNavigate();
  const toast = useToast();
  const resetSession = useSessionStore((s) => s.reset);
  const clearRecipes = useRecipeStore((s) => s.clear);
  const resetUi = useUiStore((s) => s.reset);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [working, setWorking] = useState(false);

  const handleClearSession = (): void => {
    resetSession();
    toast.success('Session cleared', 'The loaded file has been removed from memory.');
    navigate('/');
  };

  const handleDeleteAll = async (): Promise<void> => {
    setWorking(true);
    try {
      await wipeAll();
      await clearRecipes();
      resetSession();
      resetUi();
      toast.success('All data deleted', 'IndexedDB and localStorage have been cleared.');
      setConfirmOpen(false);
      navigate('/');
    } catch (err) {
      toast.error('Could not delete data', err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setWorking(false);
    }
  };

  return (
    <WizardLayout
      step="onboarding"
      title="Privacy"
      description="Your files never leave this device. Here is exactly what is stored."
      footer={<Button variant="outline" onClick={() => navigate('/')}>Home</Button>}
    >
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-4 w-4 text-success" aria-hidden="true" />
            What stays on your device
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <strong>Session memory:</strong> Your uploaded file lives in browser memory only for
            this session. It is cleared when you close the tab or press "Clear session."
          </p>
          <p>
            <strong>Recipes:</strong> Saved in IndexedDB. They contain only column names, roles,
            thresholds, and alias maps — <em>never</em> the values in your file.
          </p>
          <p>
            <strong>Preferences:</strong> Theme, language, accessibility saved in localStorage.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Data controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Clear session</p>
              <p className="text-xs text-muted-foreground">Discards the currently loaded file.</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleClearSession}>
              Clear session
            </Button>
          </div>
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <div>
              <p className="text-sm font-medium text-destructive">Delete all data</p>
              <p className="text-xs text-muted-foreground">
                Wipes IndexedDB, localStorage, and in-memory state. Cannot be undone.
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => setConfirmOpen(true)}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete all
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete all data?</DialogTitle>
            <DialogDescription>
              This deletes every recipe, all preferences, and clears the current session.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmOpen(false)} disabled={working}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => void handleDeleteAll()} disabled={working}>
              {working ? 'Deleting…' : 'Yes, delete everything'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WizardLayout>
  );
}