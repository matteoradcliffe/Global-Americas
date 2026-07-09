export interface CsvPreview {
  columns: string[];
  rows: Record<string, string>[];
  rowCount: number;
  columnCount: number;
}

export function parseCsvPreview(csv: string, limit = 100): CsvPreview {
  const parsedRows = csv
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter(Boolean)
    .map((row) => row.split(",").map((value) => value.trim()));

  if (parsedRows.length === 0) {
    return {
      columns: [],
      rows: [],
      rowCount: 0,
      columnCount: 0,
    };
  }

  const [headerRow, ...valueRows] = parsedRows;
  const columns = headerRow.map((value, index) => value || `column_${index + 1}`);
  const limitedRows = valueRows.slice(0, limit).map((row) => {
    const record: Record<string, string> = {};

    columns.forEach((column, index) => {
      record[column] = row[index] ?? "";
    });

    return record;
  });

  return {
    columns,
    rows: limitedRows,
    rowCount: valueRows.length,
    columnCount: columns.length,
  };
}
