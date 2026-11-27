import { create } from 'zustand';

import type { DataContract, PresetId, ToolConfigMap } from '@core/types';
import type { RecipeWithFingerprint } from '@core/tools/automation/recipe';
import { createRecipe } from '@core/tools/automation/recipe';
import type { SchemaFingerprint } from '@core/tools/automation/fingerprint';

import { getDb, isPersistenceAvailable } from './persistence';

export interface RecipeSummary {
  readonly id: string;
  readonly name: string;
  readonly presetId: PresetId;
  readonly createdAt: string;
  readonly columnCount: number;
}

export interface RecipeState {
  readonly items: ReadonlyArray<RecipeSummary>;
  readonly loading: boolean;
  readonly error: string | null;

  load: () => Promise<void>;
  save: (recipe: RecipeWithFingerprint) => Promise<void>;
  remove: (id: string) => Promise<void>;
  getById: (id: string) => Promise<RecipeWithFingerprint | null>;
  saveRecipeFromSession: (input: {
    name: string;
    presetId: PresetId;
    contract: DataContract;
    toolConfigs: ToolConfigMap;
    fingerprint: SchemaFingerprint;
  }) => Promise<RecipeWithFingerprint>;
  clear: () => Promise<void>;
}

function toSummary(recipe: RecipeWithFingerprint): RecipeSummary {
  return {
    id: recipe.id,
    name: recipe.name,
    presetId: recipe.presetId,
    createdAt: recipe.createdAt,
    columnCount: Object.keys(recipe.contract.roles).length,
  };
}

export const useRecipeStore = create<RecipeState>()((set, get) => ({
  items: [],
  loading: false,
  error: null,

  load: async () => {
    set({ loading: true, error: null });
    try {
      if (!isPersistenceAvailable()) {
        set({ items: [], loading: false });
        return;
      }
      const rows = (await getDb().recipes.orderBy('updatedAt').reverse().toArray()) as RecipeWithFingerprint[];
      set({ items: rows.map(toSummary), loading: false });
    } catch (err) {
      set({ loading: false, error: err instanceof Error ? err.message : 'Failed to load recipes' });
    }
  },

  save: async (recipe) => {
    if (!isPersistenceAvailable()) throw new Error('Persistence is not available in this browser.');
    await getDb().recipes.put(recipe);
    const rows = (await getDb().recipes.orderBy('updatedAt').reverse().toArray()) as RecipeWithFingerprint[];
    set({ items: rows.map(toSummary) });
  },

  remove: async (id) => {
    if (!isPersistenceAvailable()) return;
    await getDb().recipes.delete(id);
    set((s) => ({ items: s.items.filter((r) => r.id !== id) }));
  },

  getById: async (id) => {
    if (!isPersistenceAvailable()) return null;
    const recipe = (await getDb().recipes.get(id)) as RecipeWithFingerprint | undefined;
    return recipe ?? null;
  },

  saveRecipeFromSession: async (input) => {
    const recipe = createRecipe(input);
    await get().save(recipe);
    return recipe;
  },

  clear: async () => {
    if (!isPersistenceAvailable()) return;
    await getDb().recipes.clear();
    set({ items: [] });
  },
}));
