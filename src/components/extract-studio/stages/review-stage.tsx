"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, FileSpreadsheet, Database } from "lucide-react";
import { useExtract } from "../context";
import { PdfViewer } from "../ui/pdf-viewer";
import { DataTable } from "../ui/data-table";
import { ValidationPanel } from "../ui/validation-panel";
import { Button } from "@/components/ui/button";

export function ReviewStage() {
  const {
    file, statement, editableRows, selectedRowId,
    updateCell, deleteRow, selectRow, setStage, goToExport,
  } = useExtract();

  const [page, setPage] = useState(1);
  const prevSelectedRef = useRef<string | null>(null);

  /* ✅ FIX: Jump to page ONLY when a new row is selected. 
     Do NOT depend on `page`, otherwise manual page change is instantly blocked. */
  useEffect(() => {
    if (!selectedRowId) {
      prevSelectedRef.current = null;
      return;
    }
    if (prevSelectedRef.current === selectedRowId) return;
    prevSelectedRef.current = selectedRowId;

    const row = editableRows.find((r) => r.id === selectedRowId);
    if (row && row.page !== page) {
      setPage(row.page);
    }
  }, [selectedRowId, editableRows]); // ⬅️ `page` removed from deps

  if (!statement || !file) return null;

  return (
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-muted/20">
      {/* Toolbar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-card/50 px-3 py-2">
        <Button variant="ghost" size="sm" onClick={() => setStage("confirm")} className="h-8 gap-1 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Button>
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Database className="h-3 w-3" />
          <span className="hidden sm:inline">Review & edit</span>
          <span className="font-bold text-foreground">
            {editableRows.length} rows
          </span>
        </div>
        <Button
          size="sm"
          onClick={goToExport}
          className="h-8 gap-1 bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Export
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Split view */}
      <div className="flex flex-1 flex-col gap-2 overflow-hidden p-2 lg:flex-row lg:gap-3 lg:p-3">
        <div className="flex h-[40vh] shrink-0 flex-col overflow-hidden lg:h-auto lg:flex-[5]">
          <PdfViewer
            file={file}
            page={page}
            onPageChange={setPage}
            totalPages={statement.pageCount}
            rows={editableRows}
            selectedRowId={selectedRowId}
            onSelectRow={selectRow}
          />
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-[7]">
          <DataTable
            rows={editableRows}
            columns={statement.detectedColumns}
            selectedRowId={selectedRowId}
            onSelectRow={selectRow}
            onUpdateCell={updateCell}
            onDeleteRow={deleteRow}
          />
        </div>
      </div>

      {/* Validation */}
      <div className="shrink-0 px-2 pb-2 lg:px-3 lg:pb-3">
        <ValidationPanel rows={editableRows} />
      </div>
    </main>
  );
}