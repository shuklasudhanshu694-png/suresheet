import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { WizardLayout } from '@app/layouts/WizardLayout';
import { useWorker } from '@app/providers/WorkerProvider';
import { useToast } from '@app/providers/ToastProvider';
import type { RecipeWithFingerprint } from '@core/tools/automation/recipe';
import { useRecipeStore } from '@store/recipeStore';
import { useSessionStore } from '@store/sessionStore';
import { Button } from '@ui/components/primitives/Button';
import { Progress } from '@ui/components/primitives/Progress';
import { RecipeFingerprint } from '@ui/components/domain/RecipeFingerprint';

export function RunRecipeScreen(): JSX.Element {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { api, ready } = useWorker();
  const toast = useToast();
  const getById = useRecipeStore((s) => s.getById);
  const setFile = useSessionStore((s) => s.setFile);
  const setContract = useSessionStore((s) => s.setContract);
  const setToolConfigs = useSessionStore((s) => s.setToolConfigs);

  const [recipe, setRecipe] = useState<RecipeWithFingerprint | null>(null);
  const [file, setFileObj] = useState<File | null>(null);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<{
    ok: boolean;
    status: 'match' | 'drift' | 'unknown';
    missingColumns: ReadonlyArray<string>;
    extraColumns: ReadonlyArray<string>;
    typeChanges: ReadonlyArray<{ header: string; from: string; to: string }>;
  } | null>(null);

  useEffect(() => {
    if (!id) return;
    void getById(id).then(setRecipe);
  }, [id, getById]);

  const check = useCallback(async () => {
    if (!api || !recipe || !file) return;
    setChecking(true);
    try {
      const buffer = await file.arrayBuffer();
      const wb = await api.readWorkbook({ fileName: file.name, buffer });
      const fp = await api.preflightRecipe({
        workbook: wb.workbook,
        savedFingerprint: recipe.fingerprint,
        contractTemplate: {
          sheetName: recipe.contract.sheetName,
          headerRow: recipe.contract.headerRow,
        },
      });
      setResult({
        ok: fp.ok,
        status: fp.status,
        missingColumns: fp.missingColumns,
        extraColumns: fp.extraColumns,
        typeChanges: fp.typeChanges,
      });
      if (fp.ok) {
        setFile(
          {
            fileName: wb.workbook.fileName,
            fileSize: wb.workbook.fileSize,
            fileHash: wb.workbook.fileHash,
            fileType: wb.workbook.fileType,
          },
          wb.workbook,
        );
        setContract(recipe.contract);
        setToolConfigs(recipe.toolConfigs);
        toast.success('Ready to run', 'Click Continue to run the recipe.');
      }
    } catch (err) {
      toast.error('Preflight failed', err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setChecking(false);
    }
  }, [api, recipe, file, setFile, setContract, setToolConfigs, toast]);

  if (!recipe) {
    return (
      <WizardLayout step="onboarding" title="Run recipe" description="Loading…">
        <Progress value={40} />
      </WizardLayout>
    );
  }

  return (
    <WizardLayout
      step="onboarding"
      title={`Run: ${recipe.name}`}
      description="Upload a new file. SheetSure will check that its columns match the recipe before applying."
      footer={
        <>
          <Button variant="ghost" onClick={() => navigate(`/recipes/${recipe.id}`)}>Back</Button>
          <Button onClick={() => void check()} disabled={!file || !ready || checking}>
            {checking ? 'Checking…' : 'Check file'}
          </Button>
          {result?.ok ? (
            <Button onClick={() => navigate('/preview')}>Continue to preview</Button>
          ) : null}
        </>
      }
    >
      <div className="space-y-3">
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={(e) => setFileObj(e.currentTarget.files?.[0] ?? null)}
          className="text-sm"
        />
        {file ? <p className="text-xs text-muted-foreground">{file.name}</p> : null}
        {checking ? <Progress value={70} aria-label="Checking file" /> : null}
        {result ? (
          <RecipeFingerprint
            status={result.status}
            missingColumns={result.missingColumns}
            extraColumns={result.extraColumns}
            typeChanges={result.typeChanges}
          />
        ) : null}
      </div>
    </WizardLayout>
  );
}