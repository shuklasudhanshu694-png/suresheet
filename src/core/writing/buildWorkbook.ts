import type {
  AuditEntry,
  DataContract,
  FormattingRule,
  Issue,
  PivotResult,
  TabularData,
} from '@core/types';

import { evaluateFormattingRules } from '@core/tools/formatting/rules';
import { applyFormatting } from '@core/tools/formatting/write';
import { AppError } from '@lib/errors';

import { writeChangeLog } from './sheets/changeLog';
import { writeCleanedData } from './sheets/cleanedData';
import { writeDashboard, type DashboardChartImage } from './sheets/dashboard';
import { writeIssues } from './sheets/issues';
import { writeReadme } from './sheets/readme';
import { writeSummary } from './sheets/summary';

export interface BuildWorkbookInput {
  readonly fileName: string;
  readonly fileHash: string;
  readonly contract: DataContract;
  readonly table: TabularData;
  readonly pivot: PivotResult | null;
  readonly issues: ReadonlyArray<Issue>;
  readonly auditLog: ReadonlyArray<AuditEntry>;
  readonly formattingRules?: ReadonlyArray<FormattingRule>;
  readonly chartImages?: ReadonlyArray<DashboardChartImage>;
}

type ExcelJSModule = typeof import('exceljs');
type ExcelJSNamespace = ExcelJSModule & {
  default?: ExcelJSModule & { default?: ExcelJSModule };
};

/**
 * Resolves the ExcelJS module in a way that works for:
 *   - ESM builds (Workbook on the namespace directly)
 *   - CJS-interop builds (Workbook under `.default` or `.default.default`)
 *   - Browser/worker UMD builds (attaches `ExcelJS` to `globalThis` / `self`)
 *
 * This eliminates the "ExcelJS.Workbook is not a constructor" and
 * "ExcelJS module did not expose a Workbook constructor" crashes in Vite workers.
 */
function resolveExcelJS(mod: ExcelJSNamespace): ExcelJSModule {
  if (typeof (mod as ExcelJSModule).Workbook === 'function') {
    return mod as ExcelJSModule;
  }
  if (mod.default && typeof mod.default.Workbook === 'function') {
    return mod.default;
  }
  if (mod.default?.default && typeof mod.default.default.Workbook === 'function') {
    return mod.default.default;
  }
  const globalExcelJS = (globalThis as { ExcelJS?: ExcelJSModule }).ExcelJS;
  if (globalExcelJS && typeof globalExcelJS.Workbook === 'function') {
    return globalExcelJS;
  }
  throw new AppError(
    'WORKER_CRASH',
    'ExcelJS module did not expose a Workbook constructor.',
  );
}

export async function buildWorkbook(input: BuildWorkbookInput): Promise<ArrayBuffer> {
  try {
    const ExcelJS = resolveExcelJS((await import('exceljs')) as ExcelJSNamespace);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SheetSure';
    workbook.created = new Date();

    writeCleanedData(workbook, input.table);

    if (input.formattingRules && input.formattingRules.length > 0) {
      const ws = workbook.getWorksheet('Cleaned Data');
      if (ws) {
        const styles = evaluateFormattingRules({
          table: input.table,
          rules: input.formattingRules,
        });
        applyFormatting({ worksheet: ws, styles, headerRowOffset: 1 });
      }
    }

    writeSummary(workbook, input.pivot);

    const validImages = (input.chartImages ?? []).filter(
      (img) => img.pngBuffer && img.pngBuffer.byteLength > 0,
    );

    if (validImages.length > 0) {
      writeDashboard(workbook, { images: validImages });
    } else {
      const ws = workbook.addWorksheet('Dashboard');
      ws.addRow(['Dashboard']);
      ws.getRow(1).font = { bold: true, size: 16 };
      ws.addRow(['No charts configured for this run.']);
    }

    writeIssues(workbook, input.issues);
    writeChangeLog(workbook, input.auditLog);
    writeReadme(workbook, {
      fileName: input.fileName,
      fileHash: input.fileHash,
      contract: input.contract,
      rowCount: input.table.rows.length,
      issueCount: input.issues.length,
      auditCount: input.auditLog.length,
      issues: input.issues,
      auditLog: input.auditLog,
    });

    let buf: unknown;
    try {
      buf = await workbook.xlsx.writeBuffer();
    } catch (writeErr) {
      throw new AppError('WORKER_CRASH', 'Workbook assembly failed at writeBuffer.', {
        cause: writeErr,
      });
    }

    if (buf instanceof ArrayBuffer) return buf;
    if (buf instanceof Uint8Array) {
      const out = new ArrayBuffer(buf.byteLength);
      new Uint8Array(out).set(buf);
      return out;
    }
    if (buf && typeof buf === 'object' && 'buffer' in buf) {
      const candidate = (buf as { buffer: unknown }).buffer;
      if (candidate instanceof ArrayBuffer) return candidate;
    }
    throw new AppError('WORKER_CRASH', 'Workbook assembly returned an unexpected buffer type.');
  } catch (err) {
    if (err instanceof AppError) throw err;
    const detail = err instanceof Error ? err.message : String(err);
    throw new AppError('WORKER_CRASH', `Workbook assembly failed: ${detail}`, { cause: err });
  }
}