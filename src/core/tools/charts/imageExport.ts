/**
 * Convert a data URL (from renderChartToDataURL) to an ArrayBuffer
 * suitable for transfer to the worker and embedding via ExcelJS.
 */
export async function dataURLToArrayBuffer(dataURL: string): Promise<ArrayBuffer> {
  const res = await fetch(dataURL);
  const blob = await res.blob();
  return blob.arrayBuffer();
}

export async function dataURLToBase64(dataURL: string): Promise<string> {
  const comma = dataURL.indexOf(',');
  return comma >= 0 ? dataURL.slice(comma + 1) : dataURL;
}