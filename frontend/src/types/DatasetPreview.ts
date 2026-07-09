export interface DatasetPreview {
  columns: string[];
  rows: Record<string, string>[];
  rowCount: number;
  columnCount: number;
}
