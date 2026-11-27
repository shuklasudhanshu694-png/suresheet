/// <reference lib="webworker" />

import * as Comlink from 'comlink';

import { logAudit } from '@core/audit/auditLog';
import { extractTable } from '@core/extractTable';
import { detectAllIssues } from '@core/issues/detectors';
import { applyResolution } from '@core/issues/issueResolver';
import { readWorkbook as readWorkbookImpl } from '@core/parsing/readWorkbook';
import { profileSheet } from '@core/profiling/profileColumn';
import { autoCleaningConfig, runCleaning } from '@core/tools/cleaning/run';
import { computeFormulas } from '@core/tools/formulas/compute';
import { autoPivotConfig, computePivot } from '@core/tools/pivot/write';
import { autoFormattingConfig } from '@core/tools/formatting/rules';
import { buildChartData } from '@core/tools/charts/buildData';
import { recommendCharts, toChartSpec } from '@core/tools/charts/recommend';
import { buildFingerprint, hashFingerprint } from '@core/tools/automation/fingerprint';
import { preflightRecipe as preflightImpl } from '@core/tools/automation/preflight';
import { buildWorkbook as buildWorkbookImpl } from '@core/writing/buildWorkbook';
import { AppError, toAppError } from '@lib/errors';
import type { AuditEntry, InferredType } from '@core/types';

import type { ExcelWorkerApi } from './protocol';

/**
 * Worker runtime state — set via init() from the main thread.
 * Eliminates dependency on Vite's `define` (which is unreliable in worker bundles).
 */
let workerVersion = '0.0.0';
let workerBuildTime = '';

function serializeError(err: unknown): Error {
  const wrapped = err instanceof AppError ? err : toAppError(err);
  const e = new Error(wrapped.userMessage);
  (e as Error & { code?: string }).code = wrapped.code;
  return e;
}

const api: ExcelWorkerApi = {
  async init(config) {
    workerVersion = config.version;
    workerBuildTime = config.buildTime;
  },

  async ping() {
    return {
      ok: true as const,
      version: workerVersion,
      timestamp: Date.now(),
    };
  },

  async readWorkbook(input) {
    try {
      const workbook = await readWorkbookImpl(input.fileName, input.buffer);
      return { workbook };
    } catch (err) {
      throw serializeError(err);
    }
  },

  async profileAndMatch(input) {
    try {
      const sheet = input.workbook.sheets.find((s) => s.name === input.sheetName);
      if (!sheet) throw new AppError('SHEET_NOT_FOUND', `Sheet "${input.sheetName}" not found`);
      const profiles = profileSheet({ sheet, headerRow: input.headerRow });
      return { profiles };
    } catch (err) {
      throw serializeError(err);
    }
  },

  async detectIssues(input) {
    try {
      const sheet = input.workbook.sheets.find((s) => s.name === input.contract.sheetName);
      if (!sheet) throw new AppError('SHEET_NOT_FOUND', 'Sheet not found');
      const issues = detectAllIssues({
        workbook: input.workbook,
        sheet,
        profiles: input.profiles,
        contract: input.contract,
      });
      return { issues };
    } catch (err) {
      throw serializeError(err);
    }
  },

  async resolveIssues(input) {
    try {
      let contract = input.contract;
      const issueById = new Map(input.issues.map((i) => [i.id, i]));
      const updatedIssues = input.issues.map((i) => ({ ...i }));

      for (const { issueId, resolution } of input.resolutions) {
        const issue = issueById.get(issueId);
        if (!issue) continue;
        contract = applyResolution({ issue, resolution, contract });
        const idx = updatedIssues.findIndex((i) => i.id === issueId);
        if (idx >= 0 && updatedIssues[idx]) {
          updatedIssues[idx] = { ...updatedIssues[idx]!, chosenResolutionId: resolution.id };
        }
        logAudit({
          step: 'issue_resolve',
          rule: `resolve.${issue.type}`,
          columnId: issue.columnId,
          before: null,
          after: resolution.value,
          reason: `User chose "${resolution.label}" for ${issue.type}`,
          userChoice: resolution.id,
        });
      }
      return { contract, issues: updatedIssues };
    } catch (err) {
      throw serializeError(err);
    }
  },

  async runTools(input) {
    try {
      const columnTypes = input.profiles.map((p) => p.inferredType);
      const baseTable = extractTable(input.workbook, input.contract, columnTypes);
      const cleaningConfig =
        input.toolConfigs.cleaning ?? autoCleaningConfig(baseTable, input.contract);
      const cleanResult = runCleaning({
        table: baseTable,
        config: cleaningConfig,
        contract: input.contract,
      });

      let workingTable = cleanResult.table;
      const formulasAudit: AuditEntry[] = [];

      if (input.toolConfigs.formulas) {
        const fResult = computeFormulas({
          table: workingTable,
          config: input.toolConfigs.formulas,
          contract: input.contract,
        });
        workingTable = fResult.table;
        for (const a of fResult.audit) formulasAudit.push(logAudit(a));
      }

      const pivotConfig =
        input.toolConfigs.pivot ?? autoPivotConfig(workingTable, input.contract.roles);
      const pivot = computePivot({ table: workingTable, config: pivotConfig });

      const formattingRules = autoFormattingConfig(workingTable, input.contract.roles);

      const recommendations = recommendCharts({ table: workingTable, roles: input.contract.roles });
      const chartSpecs = recommendations.map((rec) => {
        const spec = toChartSpec(rec);
        return buildChartData({ table: workingTable, spec });
      });

      return {
        cleanedHeaders: workingTable.headers,
        cleanedRowsSample: workingTable.rows.slice(0, 100),
        totalRows: workingTable.rows.length,
        columnTypes: workingTable.columnTypes,
        pivot,
        formulasSummary: {
          addedColumns: workingTable.columnTypes
            .map((t, i) => ({ name: workingTable.headers[i] ?? '', type: t as InferredType }))
            .slice(baseTable.headers.length),
          computedCells: formulasAudit.length,
        },
        cleaningSummary: {
          originalRows: baseTable.rows.length,
          finalRows: workingTable.rows.length,
          duplicateRowsRemoved: cleanResult.duplicateRowsRemoved,
        },
        chartSpecs,
        formattingRules,
        auditCount: cleanResult.audit.length + formulasAudit.length,
      };
    } catch (err) {
      throw serializeError(err);
    }
  },

  async buildWorkbook(input) {
    try {
      const columnTypes = input.profiles.map((p) => p.inferredType);
      const baseTable = extractTable(input.workbook, input.contract, columnTypes);

      const cleaningConfig =
        input.toolConfigs.cleaning ?? autoCleaningConfig(baseTable, input.contract);
      const cleanResult = runCleaning({
        table: baseTable,
        config: cleaningConfig,
        contract: input.contract,
      });

      let workingTable = cleanResult.table;
      const formulasAudit: AuditEntry[] = [];

      if (input.toolConfigs.formulas) {
        const fResult = computeFormulas({
          table: workingTable,
          config: input.toolConfigs.formulas,
          contract: input.contract,
        });
        workingTable = fResult.table;
        for (const a of fResult.audit) formulasAudit.push(logAudit(a));
      }

      const pivotConfig =
        input.toolConfigs.pivot ?? autoPivotConfig(workingTable, input.contract.roles);
      const pivot = computePivot({ table: workingTable, config: pivotConfig });

      const formattingRules = autoFormattingConfig(workingTable, input.contract.roles);

      const auditLog: AuditEntry[] = [
        ...input.issues
          .filter((i) => i.chosenResolutionId)
          .map((i) =>
            logAudit({
              step: 'issue_resolve',
              rule: `resolve.${i.type}`,
              columnId: i.columnId,
              before: null,
              after: i.chosenResolutionId ?? '',
              reason: 'Resolution applied',
              userChoice: i.chosenResolutionId,
            }),
          ),
        ...cleanResult.audit.map((a) => logAudit(a)),
        ...formulasAudit,
      ];

      const xlsx = await buildWorkbookImpl({
        fileName: input.workbook.fileName,
        fileHash: input.workbook.fileHash,
        contract: input.contract,
        table: workingTable,
        pivot,
        issues: input.issues,
        auditLog,
        formattingRules,
        chartImages: input.chartImages.map((img) => ({
          specId: img.specId,
          title: img.title,
          pngBuffer: img.pngBuffer,
        })),
      });

      return {
        xlsx,
        summary: {
          cleanedRows: workingTable.rows.length,
          pivot,
          auditCount: auditLog.length,
          chartCount: input.chartImages.length,
        },
      };
    } catch (err) {
      throw serializeError(err);
    }
  },

  async buildFingerprint(input) {
    try {
      const raw = buildFingerprint(input.workbook, input.contract);
      const fingerprint = await hashFingerprint(raw);
      return { fingerprint };
    } catch (err) {
      throw serializeError(err);
    }
  },

  async preflightRecipe(input) {
    try {
      const result = await preflightImpl(
        input.savedFingerprint,
        input.workbook,
        input.contractTemplate,
      );
      return {
        ok: result.ok,
        status: result.match.status,
        currentFingerprint: result.currentFingerprint,
        missingColumns: result.match.missingColumns,
        extraColumns: result.match.extraColumns,
        typeChanges: result.match.typeChanges,
      };
    } catch (err) {
      throw serializeError(err);
    }
  },
};

Comlink.expose(api);

// Silence unused-var lint for the build-time tracker
void workerBuildTime;
