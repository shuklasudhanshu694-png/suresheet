import { create } from 'zustand';

import type {
  AuditEntry,
  ColumnProfile,
  DataContract,
  Issue,
  PresetId,
  PivotResult,
  RawWorkbook,
  ToolConfigMap,
} from '@core/types';

export type SessionPhase =
  | 'idle'
  | 'loaded'
  | 'structured'
  | 'contract-ready'
  | 'issues-detected'
  | 'tools-run'
  | 'exported';

export interface LoadedFileMeta {
  readonly fileName: string;
  readonly fileSize: number;
  readonly fileHash: string;
  readonly fileType: 'xlsx' | 'xls' | 'csv';
}

export interface ToolResultsState {
  readonly cleanedHeaders: ReadonlyArray<string>;
  readonly cleanedRowsSample: ReadonlyArray<ReadonlyArray<string | number | boolean | Date | null>>;
  readonly totalRows: number;
  readonly pivot: PivotResult | null;
  readonly formulasCount: number;
  readonly duplicateRowsRemoved: number;
  readonly auditCount: number;
}

export interface SessionState {
  readonly phase: SessionPhase;
  readonly presetId: PresetId;
  readonly fileMeta: LoadedFileMeta | null;
  readonly workbook: RawWorkbook | null;
  readonly activeSheetName: string | null;
  readonly headerRow: number | null;
  readonly selectedRange: { from: string; to: string } | null;
  readonly columnProfiles: ReadonlyArray<ColumnProfile>;
  readonly contract: DataContract | null;
  readonly issues: ReadonlyArray<Issue>;
  readonly auditLog: ReadonlyArray<AuditEntry>;
  readonly toolConfigs: ToolConfigMap;
  readonly toolResults: ToolResultsState | null;

  setPreset: (id: PresetId) => void;
  setFile: (meta: LoadedFileMeta, workbook: RawWorkbook) => void;
  setActiveSheet: (sheetName: string) => void;
  setHeaderRow: (row: number) => void;
  setSelectedRange: (range: { from: string; to: string }) => void;
  setColumnProfiles: (profiles: ReadonlyArray<ColumnProfile>) => void;
  setContract: (contract: DataContract) => void;
  setIssues: (issues: ReadonlyArray<Issue>) => void;
  appendAudit: (entry: AuditEntry) => void;
  appendAuditBatch: (entries: ReadonlyArray<AuditEntry>) => void;
  setToolConfigs: (configs: ToolConfigMap) => void;
  setToolResults: (results: ToolResultsState | null) => void;
  setPhase: (phase: SessionPhase) => void;
  reset: () => void;
}

const EMPTY = {
  phase: 'idle' as SessionPhase,
  presetId: 'custom' as PresetId,
  fileMeta: null,
  workbook: null,
  activeSheetName: null,
  headerRow: null,
  selectedRange: null,
  columnProfiles: [],
  contract: null,
  issues: [],
  auditLog: [],
  toolConfigs: {},
  toolResults: null,
} satisfies Omit<
  SessionState,
  | 'setPreset'
  | 'setFile'
  | 'setActiveSheet'
  | 'setHeaderRow'
  | 'setSelectedRange'
  | 'setColumnProfiles'
  | 'setContract'
  | 'setIssues'
  | 'appendAudit'
  | 'appendAuditBatch'
  | 'setToolConfigs'
  | 'setToolResults'
  | 'setPhase'
  | 'reset'
>;

export const useSessionStore = create<SessionState>()((set) => ({
  ...EMPTY,

  setPreset: (presetId) => set({ presetId }),

  setFile: (fileMeta, workbook) =>
    set((s) => ({
      ...EMPTY,
      presetId: s.presetId,
      phase: 'loaded' as const,
      fileMeta,
      workbook,
      activeSheetName: workbook.sheets[0]?.name ?? null,
    })),

  setActiveSheet: (activeSheetName) =>
    set({
      activeSheetName,
      headerRow: null,
      selectedRange: null,
      columnProfiles: [],
      contract: null,
      issues: [],
      toolResults: null,
    }),

  setHeaderRow: (headerRow) => set({ headerRow, phase: 'structured' }),
  setSelectedRange: (selectedRange) => set({ selectedRange }),
  setColumnProfiles: (columnProfiles) => set({ columnProfiles }),
  setContract: (contract) => set({ contract, phase: 'contract-ready' }),
  setIssues: (issues) => set({ issues, phase: 'issues-detected' }),
  appendAudit: (entry) => set((s) => ({ auditLog: [...s.auditLog, entry] })),
  appendAuditBatch: (entries) => set((s) => ({ auditLog: [...s.auditLog, ...entries] })),
  setToolConfigs: (toolConfigs) => set({ toolConfigs }),
  setToolResults: (toolResults) =>
    set({ toolResults, phase: toolResults ? 'tools-run' : 'issues-detected' }),
  setPhase: (phase) => set({ phase }),
  reset: () => set({ ...EMPTY }),
}));
