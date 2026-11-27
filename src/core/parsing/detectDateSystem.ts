import type * as XLSX from 'xlsx';

/**
 * Detects the workbook's date system.
 * Excel 1900 (default) vs 1904 (legacy Mac). Mismatch shifts every date by 4 years + 1 day.
 */
export function detectDateSystem(workbook: XLSX.WorkBook): 1900 | 1904 {
  const props = workbook.Workbook?.WBProps;
  if (props && typeof props === 'object' && 'date1904' in props) {
    return props.date1904 ? 1904 : 1900;
  }
  return 1900;
}