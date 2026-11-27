import type { Issue, RawWorkbook } from '@core/types';

import { compareFingerprints, type SchemaFingerprint } from '../../tools/automation/fingerprint';

import { makeIssue } from './_helpers';

export interface SchemaDriftInput {
  readonly workbook: RawWorkbook;
  readonly savedFingerprint: SchemaFingerprint;
  readonly currentFingerprint: SchemaFingerprint;
}

export function detectSchemaDrift(input: SchemaDriftInput): ReadonlyArray<Issue> {
  const match = compareFingerprints(input.savedFingerprint, input.currentFingerprint);
  if (match.status === 'match') return [];

  return [
    makeIssue({
      type: 'schema_drift',
      severity: 'block',
      title: 'File does not match this recipe',
      description: 'The columns or types changed since this recipe was saved.',
      evidence: {
        missingColumns: match.missingColumns,
        extraColumns: match.extraColumns,
        typeChanges: match.typeChanges,
      },
      suggestions: [
        { id: 'rebuild', label: 'Rebuild recipe for this file', value: 'rebuild' },
        { id: 'cancel', label: 'Cancel', value: 'cancel', isDefault: true },
      ],
    }),
  ];
}