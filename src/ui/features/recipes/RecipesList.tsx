import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useRecipeStore } from '@store/recipeStore';
import { Badge } from '@ui/components/primitives/Badge';
import { Button } from '@ui/components/primitives/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@ui/components/primitives/Card';

export function RecipesList(): JSX.Element {
  const navigate = useNavigate();
  const items = useRecipeStore((s) => s.items);
  const loading = useRecipeStore((s) => s.loading);
  const load = useRecipeStore((s) => s.load);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <WizardLayout
      step="onboarding"
      title="Recipes"
      description="Saved contracts + tool configurations. Reuse on new files after a schema check."
      footer={<Button variant="outline" onClick={() => navigate('/')}>Home</Button>}
    >
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading recipes…</p>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-sm text-muted-foreground">
            No recipes yet. Run a file through the wizard and enable Automation on the Tools step.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <Card key={item.id}>
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-base">{item.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()} • {item.columnCount} columns
                  </p>
                </div>
                <Badge variant="secondary">{item.presetId}</Badge>
              </CardHeader>
              <CardContent>
                <Button size="sm" onClick={() => navigate(`/recipes/${item.id}`)}>
                  Open
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </WizardLayout>
  );
}