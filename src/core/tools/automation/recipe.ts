import type {
  DataContract,
  PresetId,
  Recipe,
  ToolConfigMap,
} from '@core/types';

import type { SchemaFingerprint } from './fingerprint';

export interface CreateRecipeInput {
  readonly name: string;
  readonly presetId: PresetId;
  readonly contract: DataContract;
  readonly toolConfigs: ToolConfigMap;
  readonly fingerprint: SchemaFingerprint;
}

export interface RecipeWithFingerprint extends Recipe {
  readonly fingerprint: SchemaFingerprint;
}

export function createRecipe(input: CreateRecipeInput): RecipeWithFingerprint {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: input.name.trim().slice(0, 120) || 'Untitled recipe',
    presetId: input.presetId,
    contract: input.contract,
    toolConfigs: input.toolConfigs,
    createdAt: now,
    updatedAt: now,
    version: 1,
    fingerprint: input.fingerprint,
  };
}

export function updateRecipe(
  existing: RecipeWithFingerprint,
  patch: Partial<Pick<Recipe, 'name' | 'contract' | 'toolConfigs'>>,
): RecipeWithFingerprint {
  return {
    ...existing,
    ...patch,
    updatedAt: new Date().toISOString(),
    version: existing.version + 1,
  };
}