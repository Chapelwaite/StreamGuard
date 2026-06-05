// CSV serialization helpers.

// Escapes a single CSV cell value. null/undefined -> ''. Values containing a
// comma, double-quote, or newline are wrapped in double quotes with any internal
// double-quotes doubled.
export function escapeCsvValue(value) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

// Builds a CSV string from an array of row objects.
// columns = [{ key, header }]; the header row is emitted first, then one line
// per row pulling row[col.key] for each column (in order).
export function toCsv(rows, columns) {
  const cols = Array.isArray(columns) ? columns : [];
  const headerLine = cols.map((col) => escapeCsvValue(col.header)).join(',');

  const dataLines = (Array.isArray(rows) ? rows : []).map((row) =>
    cols.map((col) => escapeCsvValue(row ? row[col.key] : '')).join(',')
  );

  return [headerLine, ...dataLines].join('\r\n');
}

export default toCsv;
