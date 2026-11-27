import { z } from 'zod';

import { DataContractSchema, type DataContract } from './contract';
import { ToolConfigMapSchema, type ToolConfigMap } from './tool';

/**
 * A Recipe is a saved Data Contract + tool configurations + a schema fingerprint.
 * Reusing a Recipe on a new file runs the full preflight; if the fingerprint
 * does not match the current file, the run halts and the user is asked again.
 */

export const PRESET_ID_VALUES = [
  'custom',
  'retailSales',
  'schoolMarks',
  'attendance',
  'payroll',
  'inventory',
  'expenses',
  'invoices',
  'leadsCRM',
  'library',
  'survey',
] as const;

export type PresetId = (typeof PRESET_ID_VALUES)[number];
export const PresetIdSchema = z.enum(PRESET_ID_VALUES);

export interface Recipe {
  readonly id: string;
  readonly name: string;
  readonly presetId: PresetId;
  readonly contract: DataContract;
  readonly toolConfigs: ToolConfigMap;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly version: number;
}

export const RecipeSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(120),
  presetId: PresetIdSchema,
  contract: DataContractSchema,
  toolConfigs: ToolConfigMapSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  version: z.number().int().positive(),
});

export interface RecipeSummary {
  readonly id: string;
  readonly name: string;
  readonly presetId: PresetId;
  readonly createdAt: string;
  readonly columnCount: number;
}

export const RecipeSummarySchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  presetId: PresetIdSchema,
  createdAt: z.string().datetime(),
  columnCount: z.number().int().nonnegative(),
});