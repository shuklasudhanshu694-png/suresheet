import type { RawWorkbook } from '@core/types';

import type { FingerprintMatch, SchemaFingerprint } from './fingerprint';
import { buildFingerprint, compareFingerprints, hashFingerprint } from './fingerprint';

export interface PreflightResult {
  readonly ok: boolean;
  readonly match: FingerprintMatch;
  readonly currentFingerprint: SchemaFingerprint;
}

/**
 * Run preflight check before applying a recipe to a new file.
 * Returns ok=true only if fingerprints match exactly.
 */
export async function preflightRecipe(
  savedFingerprint: SchemaFingerprint,
  workbook: RawWorkbook,
  contractTemplate: { readonly sheetName: string; readonly headerRow: number },
): Promise<PreflightResult> {
  const raw = buildFingerprint(workbook, {
    version: 1,
    sheetName: contractTemplate.sheetName,
    headerRow: contractTemplate.headerRow,
    range: { from: 'A1', to: 'A1' },
    roles: {},
    semantics: {},
    aliasMaps: {},
    exclusions: {},
    thresholds: {},
    fingerprint: '',
  });
  const currentFingerprint = await hashFingerprint(raw);
  const match = compareFingerprints(savedFingerprint, currentFingerprint);
  return { ok: match.status === 'match', match, currentFingerprint };
}