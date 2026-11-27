import type { Recipe, RawWorkbook, TabularData } from '@core/types';

import { extractTable } from '@core/extractTable';

import type { RecipeWithFingerprint } from './recipe';

export interface RunRecipeInput {
  readonly recipe: RecipeWithFingerprint;
  readonly workbook: RawWorkbook;
}

export interface RunRecipeOutput {
  readonly recipe: Recipe;
  readonly table: TabularData;
}

/**
 * Apply a recipe to a workbook.
 * Precondition: preflight has already passed.
 * Extracts the table according to the recipe's contract.
 */
export function runRecipe(input: RunRecipeInput): RunRecipeOutput {
  const table = extractTable(input.workbook, input.recipe.contract);
  return { recipe: input.recipe, table };
}