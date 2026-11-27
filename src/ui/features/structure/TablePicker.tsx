import type { RawSheet } from '@core/types';

import { HeaderRowPicker } from './HeaderRowPicker';

export interface TablePickerProps {
  readonly sheet: RawSheet;
  readonly headerRow: number | null;
  readonly onChange: (row: number) => void;
}

/**
 * v1: table selection equals header-row selection.
 * When multiple tables are detected, the user picks the header row of the table they want.
 * Full multi-table extraction lands in Week 2.
 */
export function TablePicker({ sheet, headerRow, onChange }: TablePickerProps): JSX.Element {
  return <HeaderRowPicker sheet={sheet} value={headerRow} onChange={onChange} />;
}