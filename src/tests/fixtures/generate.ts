import * as XLSX from 'xlsx';

/**
 * Test fixture generator — produces messy xlsx files on demand.
 * Avoids committing binary fixtures to git; each test builds what it needs.
 */

export function generateRetailMessy(): Buffer {
  const rows: unknown[][] = [
    ['Retail Sales Report', '', '', '', '', ''],
    ['', '', '', '', '', ''],
    ['Date', 'Product', 'Qty', 'Amount', 'Status', 'Contact email'],
    ['01/02/2026', 'Widget', 5, '₹5,000', 'Paid', 'buyer1@example.com'],
    ['01/02/2026', 'Gadget ', 3, '₹3,000', 'Paid', 'buyer2@example.com'],
    ['02/02/2026', 'Widget', 2, '₹2,000', 'Pending', 'buyer3@example.com'],
    ['03/02/2026', 'Gadget', 1, '₹1,000', 'Cancelled', 'buyer4@example.com'],
    ['04/02/2026', 'Widget', 4, '₹4,000', 'Paid', 'buyer5@example.com'],
    ['', 'Total', '', '₹15,000', '', ''],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sales');
  const result: unknown = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  if (!Buffer.isBuffer(result)) {
    throw new TypeError('Expected xlsx to generate a Buffer');
  }
  return result;
}
