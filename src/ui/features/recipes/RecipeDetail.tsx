import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import type { RecipeWithFingerprint } from '@core/tools/automation/recipe';
import { useRecipeStore } from '@store/recipeStore';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

export function RecipeDetail(): JSX.Element {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const getById = useRecipeStore((s) => s.getById);
  const remove = useRecipeStore((s) => s.remove);
  const [recipe, setRecipe] = useState<RecipeWithFingerprint | null>(null);

  useEffect(() => {
    if (!id) return;
    void getById(id).then(setRecipe);
  }, [id, getById]);

  if (!recipe) {
    return (
      <WizardLayout step="onboarding" title="Recipe" description="Loading…">
        <p className="text-sm text-muted-foreground">Loading recipe…</p>
      </WizardLayout>
    );
  }

  const handleDelete = async (): Promise<void> => {
    if (!id) return;
    await remove(id);
    navigate('/recipes');
  };

  return (
    <WizardLayout
      step="onboarding"
      title={recipe.name}
      description={`Preset: ${recipe.presetId} • saved ${new Date(recipe.createdAt).toLocaleString()}`}
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate('/recipes')}>Back</Button>
          <Button variant="destructive" onClick={() => void handleDelete()}>Delete</Button>
          <Button onClick={() => navigate(`/recipes/${recipe.id}/run`)}>Run on new file</Button>
        </>
      }
    >
      <Card>
        <CardHeader><CardTitle className="text-base">Contract</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <span className="text-xs text-muted-foreground">Sheet</span>
              <p className="font-mono">{recipe.contract.sheetName}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Header row</span>
              <p className="font-mono">{recipe.contract.headerRow}</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Fingerprint</span>
              <p className="truncate font-mono text-xs">{recipe.fingerprint.hash.slice(0, 16)}…</p>
            </div>
            <div>
              <span className="text-xs text-muted-foreground">Version</span>
              <p className="font-mono">{recipe.version}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Tool configuration</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-xs text-muted-foreground">
          {Object.entries(recipe.toolConfigs).map(([k, v]) => (
            <div key={k}>
              <span className="font-mono text-foreground">{k}</span>
              <pre className="mt-1 max-h-24 overflow-auto rounded bg-muted p-2 text-2xs">
                {JSON.stringify(v, null, 2)}
              </pre>
            </div>
          ))}
        </CardContent>
      </Card>
    </WizardLayout>
  );
}