import type { CellValue, CleaningConfig, DataContract, InferredType, LogInput, TabularData } from '@core/types';

import { runTransformPipeline, type TransformPipelineConfig } from '../../transforms/pipeline';

export interface CleanInput {
  readonly table: TabularData;
  readonly config: CleaningConfig;
  readonly contract: DataContract;
}

export interface CleanOutput {
  readonly table: TabularData;
  readonly audit: ReadonlyArray<LogInput>;
  readonly duplicateRowsRemoved: number;
}

/**
 * Applies cleaning transforms according to the confirmed contract and config.
 */
export function runCleaning(input: CleanInput): CleanOutput {
  const { table, config, contract } = input;

  const indexOf = (columnId: string): number =>
    table.sourceColumnIds.findIndex((c) => c === columnId);

  const pipelineConfig: {
    -readonly [K in keyof TransformPipelineConfig]?: TransformPipelineConfig[K];
  } = {};

  if (config.trimText.length > 0) {
    pipelineConfig.cleanText = {
      columnIndexes: config.trimText.map(indexOf).filter((i) => i >= 0),
      mode: 'collapse',
    };
  }
  if (config.caseFold.length > 0) {
    pipelineConfig.cleanText = {
      columnIndexes: config.caseFold.map(indexOf).filter((i) => i >= 0),
      mode: 'casefold_lower',
    };
  }
  if (config.coerceNumbers.length > 0) {
    pipelineConfig.parseNumber = {
      columnIndexes: config.coerceNumbers.map(indexOf).filter((i) => i >= 0),
      allowCurrency: true,
      treatBlankAsZero: contract.semantics.blankPolicy === 'zero',
    };
  }
  if (Object.keys(config.parseDates).length > 0) {
    const idx: number[] = [];
    for (const columnId of Object.keys(config.parseDates)) {
      const i = indexOf(columnId);
      if (i >= 0) idx.push(i);
    }
    if (idx.length > 0) {
      pipelineConfig.parseDate = {
        columnIndexes: idx,
        preferredFormat: (contract.semantics.dateFormat ?? 'auto') as never,
      };
    }
  }
  if (config.dedupe.length > 0) {
    const d = config.dedupe[0];
    if (d) {
      pipelineConfig.dedupe = {
        keyColumns: d.keyColumns.map(indexOf).filter((i) => i >= 0),
        valueColumns: [],
        strategy: d.strategy,
      };
    }
  }

  const result = runTransformPipeline(
    table.rows,
    table.columnTypes,
    pipelineConfig,
    table.rowNumbers,
  );

  return {
    table: {
      headers: table.headers,
      sourceColumnIds: table.sourceColumnIds,
      rows: result.rows,
      rowNumbers: table.rowNumbers.slice(0, result.rows.length),
      columnTypes: result.columnTypes,
    },
    audit: result.audit,
    duplicateRowsRemoved: result.duplicateRowsRemoved,
  };
}

/**
 * Helper for building a permissive default cleaning config from a contract.
 */
export function autoCleaningConfig(
  table: TabularData,
  contract: DataContract,
): CleaningConfig {
  const trimText: string[] = [];
  const caseFold: string[] = [];
  const coerceNumbers: string[] = [];
  const parseDates: Record<string, string> = {};
  const dedupe: Array<{ keyColumns: ReadonlyArray<string>; strategy: 'first' | 'last' | 'aggregate' | 'error' }> = [];

  for (let i = 0; i < table.sourceColumnIds.length; i++) {
    const colId = table.sourceColumnIds[i] ?? '';
    const role = contract.roles[colId];
    const type = table.columnTypes[i] as InferredType | undefined;

    if (role === 'time.date' || role === 'person.dob') {
      parseDates[colId] = contract.semantics.dateFormat ?? 'auto';
    } else if (role && role.startsWith('metric.')) {
      coerceNumbers.push(colId);
    } else if (role && (role.startsWith('person.') || role.startsWith('product.') || role === 'org.branch')) {
      trimText.push(colId);
    } else if (type === 'string') {
      trimText.push(colId);
    }
  }

  return { trimText, caseFold, coerceNumbers, parseDates, dedupe };
}

export type Cell = CellValue;