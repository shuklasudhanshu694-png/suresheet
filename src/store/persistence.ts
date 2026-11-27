import Dexie, { type Table } from 'dexie';

import type { Recipe } from '@core/types';

/**
 * SheetSure persistent store — IndexedDB via Dexie.
 * Only Recipes and Settings are persisted. NO file data is ever stored.
 *
 * Schema migrations are versioned. Forward-only.
 */

export class SheetSureDB extends Dexie {
  recipes!: Table<Recipe, string>;

  constructor() {
    super('sheetsure-db');

    this.version(1).stores({
      recipes: 'id, name, presetId, createdAt, updatedAt',
    });
  }
}

let instance: SheetSureDB | null = null;

export function getDb(): SheetSureDB {
  if (!instance) {
    instance = new SheetSureDB();
  }
  return instance;
}

/**
 * Wipe everything SheetSure stored locally.
 * Called by Settings → "Delete all".
 */
export async function wipeAll(): Promise<void> {
  const db = getDb();
  await db.delete();
  instance = null;
  try {
    localStorage.removeItem('sheetsure-ui');
  } catch {
    // localStorage may be unavailable (private mode); ignore.
  }
}

/**
 * Feature-detection for IndexedDB availability.
 * If unavailable, the Recipes feature falls back to in-memory only.
 */
export function isPersistenceAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined';
  } catch {
    return false;
  }
}