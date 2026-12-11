"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import {
  Trash2, AlertTriangle, CheckCircle2,
} from "lucide-react";
import type { ExtractedRow, DetectedColumn } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Props = {
  rows: ExtractedRow[];
  columns: DetectedColumn[];
  selectedRowId: string | null;
  onSelectRow: (id: string) => void;
  onUpdateCell: (rowId: string, columnKey: string, value: string) => void;
  onDeleteRow: (rowId: string) => void;
};

export function DataTable({
  rows, columns, selectedRowId, onSelectRow, onUpdateCell, onDeleteRow,
}: Props) {
  const [editing, setEditing] = useState<{ rowId: string; colKey: string; value: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* Auto-focus input when editing starts */
  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  // 🔥 FIX: Sirf tab chale jab naya cell edit karna shuru ho (har word type pe nahi)
  }, [editing?.rowId, editing?.colKey]);

  const commit = () => {
    if (!editing) return;
    onUpdateCell(editing.rowId, editing.colKey, editing.value);
    setEditing(null);
  };

  const cancel = () => setEditing(null);

  const visibleCols = useMemo(
    () => columns.filter((c) => c.key !== "_source"),
    [columns]
  );

  if (rows.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        No rows extracted
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="shrink-0 border-b border-border bg-muted/30 px-3 py-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Extracted Transactions
          </span>
          <Badge variant="secondary" className="text-[10px]">
            {rows.length} row{rows.length !== 1 && "s"}
          </Badge>
        </div>
      </div>
      
      {/* Scrollable area */}
      <div className="relative flex-1 overflow-auto">
        <table className="w-full min-w-max text-xs">
          <thead className="sticky top-0 z-20 bg-card shadow-sm">
            <tr className="border-b border-border">
              <th className="w-10 px-2 py-2 text-left text-[10px] font-semibold text-muted-foreground bg-card">#</th>
              {visibleCols.map((c) => (
                <th
                  key={c.key}
                  className="whitespace-nowrap px-2 py-2 text-left text-[10px] font-semibold text-muted-foreground bg-card"
                >
                  {c.label}
                </th>
              ))}
              {/* Sticky Action Header */}
              <th className="sticky right-0 z-20 w-14 bg-card px-2 py-2 text-right text-[10px] font-semibold text-muted-foreground shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)] border-l border-border/50">
                Act
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const selected = selectedRowId === row.id;
              const hasWarning = row.warnings.length > 0;
              return (
                <tr
                  key={row.id}
                  onClick={() => onSelectRow(row.id)}
                  className={cn(
                    "group cursor-pointer border-b border-border/50 transition-colors",
                    selected && "bg-emerald-500/10",
                    !selected && hasWarning && "bg-amber-500/5 hover:bg-amber-500/10",
                    !selected && !hasWarning && "hover:bg-muted/40"
                  )}
                >
                  <td className="px-2 py-1.5 text-center font-mono text-[10px] text-muted-foreground">
                    {idx + 1}
                  </td>
                  {visibleCols.map((col) => {
                    const cell = row.cells[col.key];
                    const isEditing = editing?.rowId === row.id && editing?.colKey === col.key;
                    
                    return (
                      <td
                        key={col.key}
                        className="max-w-[280px] px-2 py-1 align-top"
                        onClick={(e) => {
                          if (!isEditing) {
                            e.stopPropagation(); // Don't select row if we're trying to edit
                            setEditing({
                              rowId: row.id,
                              colKey: col.key,
                              value: cell?.raw ?? "",
                            });
                          }
                        }}
                      >
                        {isEditing ? (
                          <div 
                            className="flex items-center gap-1" 
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Input
                              ref={inputRef}
                              value={editing.value}
                              onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") commit();
                                else if (e.key === "Escape") cancel();
                              }}
                              onBlur={commit}
                              className="h-7 px-1.5 text-xs"
                            />
                          </div>
                        ) : (
                          <div className="truncate cursor-text hover:bg-muted/50 rounded px-1 -mx-1 py-0.5 transition-colors">
                            <CellDisplay cell={cell} />
                          </div>
                        )}
                      </td>
                    );
                  })}
                  
                  {/* Sticky Action Cell */}
                  <td className={cn(
                    "sticky right-0 z-10 px-2 py-1.5 text-right shadow-[-4px_0_8px_-4px_rgba(0,0,0,0.1)] border-l border-border/50",
                    selected ? "bg-emerald-500/10 backdrop-blur-sm" : 
                    hasWarning && !selected ? "bg-amber-500/5 backdrop-blur-sm" : 
                    "bg-card group-hover:bg-muted/40"
                  )}>
                    <div className="flex items-center justify-end gap-1">
                      {hasWarning ? (
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-500" aria-label={row.warnings.join("; ")} />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteRow(row.id);
                        }}
                        aria-label="Delete row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CellDisplay({ cell }: { cell: ExtractedRow["cells"][string] | undefined }) {
  if (!cell || cell.type === "empty") {
    return <span className="text-muted-foreground/40">—</span>;
  }
  if (cell.type === "date" && cell.parsed instanceof Date) {
    const d = cell.parsed;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return <span className="font-mono text-foreground">{`${y}-${m}-${dd}`}</span>;
  }
  if (cell.type === "amount" && typeof cell.parsed === "number") {
    const isNegative = cell.parsed < 0;
    const formatted = Math.abs(cell.parsed).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return (
      <span className={cn("font-mono font-medium tabular-nums", isNegative ? "text-red-600" : "text-foreground")}>
        {isNegative && "−"}{formatted}
      </span>
    );
  }
  return (
    <span className="block truncate text-foreground" title={cell.raw}>
      {cell.raw}
    </span>
  );
}