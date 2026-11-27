import type { CellValue, InferredType, LogInput } from '@core/types';

import { cleanText, type CleanTextConfig } from './cleanText';
import { dedupe, type DedupeConfig } from './dedupe';
import { normalizeCategory, type NormalizeCategoryConfig } from './normalizeCategory';
import { normalizeName, type NormalizeNameConfig } from './normalizeName';
import { normalizeStatus, type NormalizeStatusConfig } from './normalizeStatus';
import { parseDate, type ParseDateConfig } from './parseDate';
import { parseNumber, type ParseNumberConfig } from './parseNumber';
import { preserveZeros, type PreserveZerosConfig } from './preserveZeros';
import { splitAgeDob, type SplitAgeDobConfig } from './splitAgeDob';
import { splitMultiValue, type SplitMultiValueConfig } from './splitMultiValue';

export interface TransformPipelineConfig {
  readonly cleanText?: CleanTextConfig;
  readonly parseNumber?: ParseNumberConfig;
  readonly parseDate?: ParseDateConfig;
  readonly normalizeStatus?: NormalizeStatusConfig;
  readonly normalizeCategory?: NormalizeCategoryConfig;
  readonly normalizeName?: NormalizeNameConfig;
  readonly splitMultiValue?: SplitMultiValueConfig;
  readonly preserveZeros?: PreserveZerosConfig;
  readonly splitAgeDob?: SplitAgeDobConfig;
  readonly dedupe?: DedupeConfig;
}

export interface PipelineResult {
  readonly rows: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly columnTypes: ReadonlyArray<InferredType>;
  readonly audit: ReadonlyArray<LogInput>;
  readonly duplicateRowsRemoved: number;
}

export function runTransformPipeline(
  rows: ReadonlyArray<ReadonlyArray<CellValue>>,
  columnTypes: ReadonlyArray<InferredType>,
  config: TransformPipelineConfig,
  rowNumbers: ReadonlyArray<number>,
): PipelineResult {
  let currentRows: ReadonlyArray<ReadonlyArray<CellValue>> = rows;
  let currentTypes: ReadonlyArray<InferredType> = columnTypes;
  const audit: LogInput[] = [];
  let duplicateRowsRemoved = 0;

  if (config.cleanText) {
    const r = cleanText(currentRows, config.cleanText);
    currentRows = r.rows;
    audit.push(...r.audit);
  }
  if (config.parseNumber) {
    const r = parseNumber(currentRows, config.parseNumber);
    currentRows = r.rows;
    currentTypes = currentTypes.map((t, i) =>
      config.parseNumber?.columnIndexes.includes(i) ? 'number' : t,
    );
    audit.push(...r.audit);
  }
  if (config.parseDate) {
    const r = parseDate(currentRows, config.parseDate);
    currentRows = r.rows;
    currentTypes = currentTypes.map((t, i) =>
      config.parseDate?.columnIndexes.includes(i) ? 'date' : t,
    );
    audit.push(...r.audit);
  }
  if (config.normalizeStatus) {
    const r = normalizeStatus(currentRows, config.normalizeStatus);
    currentRows = r.rows;
    audit.push(...r.audit);
  }
  if (config.normalizeCategory) {
    const r = normalizeCategory(currentRows, config.normalizeCategory);
    currentRows = r.rows;
    audit.push(...r.audit);
  }
  if (config.normalizeName) {
    const r = normalizeName(currentRows, config.normalizeName);
    currentRows = r.rows;
    audit.push(...r.audit);
  }
  if (config.splitMultiValue) {
    const r = splitMultiValue(currentRows, config.splitMultiValue);
    currentRows = r.rows;
    audit.push(...r.audit);
  }
  if (config.preserveZeros) {
    const r = preserveZeros(currentRows, config.preserveZeros);
    currentRows = r.rows;
    audit.push(...r.audit);
  }
  if (config.splitAgeDob) {
    const r = splitAgeDob(currentRows, config.splitAgeDob);
    currentRows = r.rows;
    audit.push(...r.audit);
  }
  if (config.dedupe) {
    const r = dedupe(currentRows, config.dedupe, rowNumbers);
    currentRows = r.rows;
    duplicateRowsRemoved = r.removedCount;
    audit.push(...r.audit);
  }

  return {
    rows: currentRows,
    columnTypes: currentTypes,
    audit,
    duplicateRowsRemoved,
  };
}