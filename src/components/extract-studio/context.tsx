"use client";

import {
  createContext, useCallback, useContext, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import type {
  StatementData, ExtractedRow, DetectedColumn, Template,
} from "./types";
import { extractStatement } from "./engine/pipeline";
import { checkBalance, type ColumnMap } from "./engine/balance-checker";
import { parseCell } from "./engine/type-inference";
import { addHistoryEntry } from "./storage/history";
import { incrementTemplateUsage } from "./storage/templates";

export type Stage = "upload" | "processing" | "confirm" | "review" | "export";

type Ctx = {
  file: File | null;
  stage: Stage;
  progress: number;
  progressMsg: string;
  error: string | null;
  statement: StatementData | null;
  editableRows: ExtractedRow[];
  columnMap: ColumnMap;
  selectedRowId: string | null;
  appliedTemplate: Template | null;

  setFile: (f: File) => Promise<void>;
  reprocessWithColumns: (columns: DetectedColumn[]) => Promise<void>;
  updateCell: (rowId: string, columnKey: string, value: string) => void;
  deleteRow: (rowId: string) => void;
  selectRow: (id: string | null) => void;
  confirmColumns: () => void;
  goToExport: () => void;
  applyTemplate: (t: Template) => Promise<void>;
  reset: () => void;
  setStage: (s: Stage) => void;
};

const Ctx = createContext<Ctx | null>(null);

function buildColumnMap(columns: DetectedColumn[]): ColumnMap {
  return {
    dateKey: columns.find((c) => c.key === "date")?.key,
    descKey: columns.find((c) => c.key === "description")?.key,
    debitKey: columns.find((c) => c.key === "debit")?.key,
    creditKey: columns.find((c) => c.key === "credit")?.key,
    amountKey: columns.find((c) => c.key === "amount")?.key,
    balanceKey: columns.find((c) => c.key === "balance")?.key,
  };
}

export function ExtractProvider({ children }: { children: ReactNode }) {
  const [file, setFileState] = useState<File | null>(null);
  const [stage, setStage] = useState<Stage>("upload");
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [statement, setStatement] = useState<StatementData | null>(null);
  const [editableRows, setEditableRows] = useState<ExtractedRow[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [appliedTemplate, setAppliedTemplate] = useState<Template | null>(null);

  const statementRef = useRef<StatementData | null>(null);

  const columnMap = useMemo(
    () => buildColumnMap(statement?.detectedColumns ?? []),
    [statement]
  );

  const runExtraction = useCallback(
    async (f: File, columns: DetectedColumn[] | null) => {
      setStage("processing");
      setProgress(0);
      setProgressMsg("Starting…");
      setError(null);
      try {
        const result = await extractStatement(f, columns, (pct, msg) => {
          setProgress(pct);
          setProgressMsg(msg);
        });
        statementRef.current = result;
        setStatement(result);
        setEditableRows(result.rows);
        setSelectedRowId(null);
        setStage("confirm");

        addHistoryEntry({
          fileName: result.fileName,
          pageCount: result.pageCount,
          rowCount: result.rows.length,
          bankName: result.bankSignature?.name ?? null,
          currency: result.metadata.currency ?? null,
          validationPassed: result.validation.valid,
          rowErrorCount: result.validation.rowErrors.length,
        });
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Extraction failed.";
        setError(msg);
        setStage("upload");
      }
    },
    []
  );

  const setFile = useCallback(
    async (f: File) => {
      setFileState(f);
      setAppliedTemplate(null);
      await runExtraction(f, null);
    },
    [runExtraction]
  );

  const reprocessWithColumns = useCallback(
    async (columns: DetectedColumn[]) => {
      if (!file) return;
      await runExtraction(file, columns);
    },
    [file, runExtraction]
  );

  const applyTemplate = useCallback(
    async (t: Template) => {
      if (!file) return;
      setAppliedTemplate(t);
      incrementTemplateUsage(t.id);
      await runExtraction(file, t.columns);
    },
    [file, runExtraction]
  );

  const updateCell = useCallback(
    (rowId: string, columnKey: string, value: string) => {
      setEditableRows((prev) =>
        prev.map((row) => {
          if (row.id !== rowId) return row;
          const types = statementRef.current?.columnTypes ?? {};
          const parsed = parseCell(value, types[columnKey] ?? "text");
          return {
            ...row,
            cells: { ...row.cells, [columnKey]: parsed },
          };
        })
      );
    },
    []
  );

  const deleteRow = useCallback((rowId: string) => {
    setEditableRows((prev) => prev.filter((r) => r.id !== rowId));
    setSelectedRowId((curr) => (curr === rowId ? null : curr));
  }, []);

  const selectRow = useCallback((id: string | null) => {
    setSelectedRowId(id);
  }, []);

  const confirmColumns = useCallback(() => {
    setStage("review");
  }, []);

  const goToExport = useCallback(() => {
    if (!statementRef.current) return;
    // Re-validate after edits
    const updated = checkBalance(editableRows, columnMap);
    const merged: StatementData = {
      ...statementRef.current,
      rows: editableRows,
      validation: updated,
    };
    statementRef.current = merged;
    setStatement(merged);
    setStage("export");
  }, [editableRows, columnMap]);

  const reset = useCallback(() => {
    setFileState(null);
    setStage("upload");
    setProgress(0);
    setProgressMsg("");
    setError(null);
    setStatement(null);
    setEditableRows([]);
    setSelectedRowId(null);
    setAppliedTemplate(null);
    statementRef.current = null;
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      file, stage, progress, progressMsg, error, statement,
      editableRows, columnMap, selectedRowId, appliedTemplate,
      setFile, reprocessWithColumns, updateCell, deleteRow, selectRow,
      confirmColumns, goToExport, applyTemplate, reset, setStage,
    }),
    [
      file, stage, progress, progressMsg, error, statement,
      editableRows, columnMap, selectedRowId, appliedTemplate,
      setFile, reprocessWithColumns, updateCell, deleteRow, selectRow,
      confirmColumns, goToExport, applyTemplate, reset,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useExtract() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useExtract must be used within ExtractProvider");
  return c;
}