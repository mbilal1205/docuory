export type TextItem = {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
};

export type BankSignature = {
  id: string;
  name: string;
  country: string;
  headerPatterns: string[];
  expectedColumns: string[];
  dateFormats: string[];
  amountFormat: "comma_dot" | "dot_comma" | "space";
  currency: string;
};

export type DetectedColumn = {
  key: string;
  label: string;
  xStart: number;
  xEnd: number;
  confidence: number;
};

export type CellValue = {
  raw: string;
  parsed: string | number | Date | null;
  type: "date" | "amount" | "text" | "empty";
  confidence: number;
};

export type ExtractedRow = {
  id: string;
  page: number;
  yTop: number;
  yBottom: number;
  cells: Record<string, CellValue>;
  confidence: number;
  warnings: string[];
};

export type ColumnType = "date" | "amount" | "text";

export type StatementMetadata = {
  accountNumber?: string;
  openingBalance?: number;
  closingBalance?: number;
  currency?: string;
};

export type ValidationResult = {
  valid: boolean;
  openingBalance?: number;
  closingBalance?: number;
  computedClosingBalance?: number;
  difference?: number;
  rowErrors: { rowId: string; reason: string }[];
};

export type DuplicateMatch = {
  rowIdA: string;
  rowIdB: string;
  fileA: string;
  fileB: string;
  similarity: number;
};

export type StatementData = {
  fileName: string;
  pageCount: number;
  bankSignature: BankSignature | null;
  detectedColumns: DetectedColumn[];
  headerRow: { y: number; items: TextItem[] } | null;
  rows: ExtractedRow[];
  metadata: StatementMetadata;
  validation: ValidationResult;
  columnTypes: Record<string, ColumnType>;
  isScanned: boolean;
  warnings: string[];
};

export type Template = {
  id: string;
  name: string;
  bankId?: string;
  columns: DetectedColumn[];
  createdAt: number;
  updatedAt: number;
  usageCount: number;
};