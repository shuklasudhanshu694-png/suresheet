import { AppError } from '@lib/errors';
import type { RawWorkbook } from '@core/types';

import { readCsv } from './readCsv';
import { readXlsx } from './readXlsx';

export async function readWorkbook(fileName: string, buffer: ArrayBuffer): Promise<RawWorkbook> {
  if (buffer.byteLength === 0) {
    throw new AppError('FILE_EMPTY', 'The file is empty.');
  }

  const lower = fileName.toLowerCase();
  if (lower.endsWith('.csv')) {
    return readCsv(fileName, buffer);
  }
  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    return readXlsx(fileName, buffer);
  }
  if (lower.endsWith('.xlsm') || lower.endsWith('.xlsb')) {
    throw new AppError(
      'FILE_MACRO_BLOCKED',
      'Macro-enabled or binary workbooks are not supported. Save as .xlsx.',
    );
  }
  if (lower.endsWith('.ods')) {
    throw new AppError(
      'FILE_TYPE_UNSUPPORTED',
      'OpenDocument (.ods) files are not supported. Save as .xlsx.',
    );
  }
  throw new AppError(
    'FILE_TYPE_UNSUPPORTED',
    'Only .xlsx, .xls, and .csv files are supported.',
  );
}