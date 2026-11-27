import type { ChartSpec, ColumnRole, PresetId, ToolConfigMap } from '@core/types';

import { attendance } from './attendance';
import { custom } from './custom';
import { expenses } from './expenses';
import { inventory } from './inventory';
import { invoices } from './invoices';
import { leadsCRM } from './leadsCRM';
import { library } from './library';
import { payroll } from './payroll';
import { retailSales } from './retailSales';
import { schoolMarks } from './schoolMarks';
import { survey } from './survey';

export interface PresetChartRec {
  readonly title: string;
  readonly kind: ChartSpec['kind'];
  readonly dimensionRole: ColumnRole;
  readonly measureRole: ColumnRole;
}

export interface Preset {
  readonly id: PresetId;
  readonly label: string;
  readonly description: string;
  readonly requiredRoles: ReadonlyArray<ColumnRole>;
  readonly optionalRoles: ReadonlyArray<ColumnRole>;
  readonly defaultToolConfigs: Partial<ToolConfigMap>;
  readonly chartRecommendations: ReadonlyArray<PresetChartRec>;
}

export const PRESETS: Readonly<Record<PresetId, Preset>> = {
  custom,
  retailSales,
  schoolMarks,
  payroll,
  attendance,
  inventory,
  expenses,
  invoices,
  leadsCRM,
  library,
  survey,
};

export function getPreset(id: PresetId): Preset {
  return PRESETS[id] ?? custom;
}

export function listPresets(): ReadonlyArray<Preset> {
  return Object.values(PRESETS);
}
