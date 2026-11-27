import type {
  AuditEntry,
  CellValue,
  ColumnProfile,
  DataContract,
  FormattingRule,
  InferredType,
  Issue,
  PivotResult,
  RawWorkbook,
  Resolution,
  ToolConfigMap,
} from '@core/types';
import type { ChartSpecWithData } from '@core/tools/charts/spec';
import type { SchemaFingerprint } from '@core/tools/automation/fingerprint';

export interface InitConfig {
  readonly version: string;
  readonly buildTime: string;
}

export interface PingResult {
  readonly ok: true;
  readonly version: string;
  readonly timestamp: number;
}

export interface ReadWorkbookInput {
  readonly fileName: string;
  readonly buffer: ArrayBuffer;
}

export interface ReadWorkbookResult {
  readonly workbook: RawWorkbook;
}

export interface ProfileAndMatchInput {
  readonly workbook: RawWorkbook;
  readonly sheetName: string;
  readonly headerRow: number;
}

export interface ProfileAndMatchResult {
  readonly profiles: ReadonlyArray<ColumnProfile>;
}

export interface DetectIssuesInput {
  readonly workbook: RawWorkbook;
  readonly contract: DataContract;
  readonly profiles: ReadonlyArray<ColumnProfile>;
}

export interface DetectIssuesResult {
  readonly issues: ReadonlyArray<Issue>;
}

export interface ResolveInput {
  readonly contract: DataContract;
  readonly resolutions: ReadonlyArray<{ issueId: string; resolution: Resolution }>;
  readonly issues: ReadonlyArray<Issue>;
}

export interface ResolveResult {
  readonly contract: DataContract;
  readonly issues: ReadonlyArray<Issue>;
}

export interface RunToolsInput {
  readonly workbook: RawWorkbook;
  readonly contract: DataContract;
  readonly toolConfigs: ToolConfigMap;
  readonly profiles: ReadonlyArray<ColumnProfile>;
}

export interface RunToolsResult {
  readonly cleanedHeaders: ReadonlyArray<string>;
  readonly cleanedRowsSample: ReadonlyArray<ReadonlyArray<CellValue>>;
  readonly totalRows: number;
  readonly columnTypes: ReadonlyArray<InferredType>;
  readonly pivot: PivotResult | null;
  readonly formulasSummary: {
    readonly addedColumns: ReadonlyArray<{ name: string; type: InferredType }>;
    readonly computedCells: number;
  };
  readonly cleaningSummary: {
    readonly originalRows: number;
    readonly finalRows: number;
    readonly duplicateRowsRemoved: number;
  };
  readonly chartSpecs: ReadonlyArray<ChartSpecWithData>;
  readonly formattingRules: ReadonlyArray<FormattingRule>;
  readonly auditCount: number;
}

export interface ChartImageInput {
  readonly specId: string;
  readonly title: string;
  readonly pngBuffer: ArrayBuffer;
}

export interface BuildWorkbookInput {
  readonly workbook: RawWorkbook;
  readonly contract: DataContract;
  readonly toolConfigs: ToolConfigMap;
  readonly profiles: ReadonlyArray<ColumnProfile>;
  readonly issues: ReadonlyArray<Issue>;
  readonly chartImages: ReadonlyArray<ChartImageInput>;
}

export interface BuildWorkbookResult {
  readonly xlsx: ArrayBuffer;
  readonly summary: {
    readonly cleanedRows: number;
    readonly pivot: PivotResult | null;
    readonly auditCount: number;
    readonly chartCount: number;
  };
}

export interface BuildFingerprintInput {
  readonly workbook: RawWorkbook;
  readonly contract: DataContract;
}

export interface BuildFingerprintResult {
  readonly fingerprint: SchemaFingerprint;
}

export interface PreflightInput {
  readonly workbook: RawWorkbook;
  readonly savedFingerprint: SchemaFingerprint;
  readonly contractTemplate: { readonly sheetName: string; readonly headerRow: number };
}

export interface PreflightResult {
  readonly ok: boolean;
  readonly status: 'match' | 'drift' | 'unknown';
  readonly currentFingerprint: SchemaFingerprint;
  readonly missingColumns: ReadonlyArray<string>;
  readonly extraColumns: ReadonlyArray<string>;
  readonly typeChanges: ReadonlyArray<{ header: string; from: string; to: string }>;
}

export interface ExcelWorkerApi {
  init(config: InitConfig): Promise<void>;
  ping(): Promise<PingResult>;
  readWorkbook(input: ReadWorkbookInput): Promise<ReadWorkbookResult>;
  profileAndMatch(input: ProfileAndMatchInput): Promise<ProfileAndMatchResult>;
  detectIssues(input: DetectIssuesInput): Promise<DetectIssuesResult>;
  resolveIssues(input: ResolveInput): Promise<ResolveResult>;
  runTools(input: RunToolsInput): Promise<RunToolsResult>;
  buildWorkbook(input: BuildWorkbookInput): Promise<BuildWorkbookResult>;
  buildFingerprint(input: BuildFingerprintInput): Promise<BuildFingerprintResult>;
  preflightRecipe(input: PreflightInput): Promise<PreflightResult>;
}

export type RemoteExcelWorkerApi = ExcelWorkerApi;
export type { ChartSpecWithData };
