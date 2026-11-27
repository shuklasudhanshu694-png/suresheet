import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useToast } from '@app/providers/ToastProvider';
import { useRecipeStore } from '@store/recipeStore';
import { useSessionStore } from '@store/sessionStore';
import { Button } from '@ui/components/primitives/Button';
import { Input } from '@ui/components/primitives/Input';
import { Label } from '@ui/components/primitives/Label';

export function AutomationTool(): JSX.Element {
  const navigate = useNavigate();
  const toast = useToast();
  const saveRecipe = useRecipeStore((s) => s.saveRecipeFromSession);

  const presetId = useSessionStore((s) => s.presetId);
  const contract = useSessionStore((s) => s.contract);
  const toolConfigs = useSessionStore((s) => s.toolConfigs);
  const fileMeta = useSessionStore((s) => s.fileMeta);

  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = useCallback(async () => {
    if (!contract || !fileMeta) return;
    setSaving(true);
    try {
      const fingerprint = {
        version: 1 as const,
        sheetName: contract.sheetName,
        columns: Object.entries(contract.roles).map(([columnId, role]) => ({
          header: columnId,
          inferredType: role,
        })),
        hash: contract.fingerprint,
      };
      const recipe = await saveRecipe({
        name: name || `Recipe ${new Date().toLocaleDateString()}`,
        presetId,
        contract,
        toolConfigs,
        fingerprint,
      });
      toast.success('Recipe saved', recipe.name);
      navigate('/recipes');
    } catch (err) {
      toast.error('Could not save recipe', err instanceof Error ? err.message : 'Unknown');
    } finally {
      setSaving(false);
    }
  }, [contract, fileMeta, name, navigate, presetId, saveRecipe, toast, toolConfigs]);

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Save this contract + tool configuration as a Recipe. Reuse it on future files — SheetSure will stop and ask if the columns changed.
      </p>
      <div className="space-y-1">
        <Label htmlFor="recipe-name" className="text-xs">Recipe name</Label>
        <Input
          id="recipe-name"
          placeholder="e.g. Monthly retail sales"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          className="h-8 text-xs"
        />
      </div>
      <Button size="sm" onClick={() => void handleSave()} disabled={saving || !contract}>
        {saving ? 'Saving…' : 'Save recipe'}
      </Button>
    </div>
  );
}