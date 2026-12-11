"use client";

import { useState } from "react";
import {
  ChevronDown, ChevronUp, CheckCircle2, AlertTriangle, XCircle, Info,
} from "lucide-react";
import { useExtract } from "../context";
import type { ValidationResult, ExtractedRow } from "../types";
import { cn } from "@/lib/utils";

export function ValidationPanel({ rows }: { rows: ExtractedRow[] }) {
  const { statement, columnMap, selectRow } = useExtract();
  const [open, setOpen] = useState(false);

  if (!statement) return null;

  const v: ValidationResult = statement.validation;
  const hasErrors = !v.valid || v.rowErrors.length > 0;
  const currency = statement.metadata.currency ?? "";

  const formatAmount = (n: number | undefined) => {
    if (n === undefined) return "—";
    return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div
      className={cn(
        "shrink-0 overflow-hidden rounded-xl border transition-all",
        hasErrors
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-emerald-500/30 bg-emerald-500/5"
      )}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
      >
        <div className="flex min-w-0 items-center gap-2">
          {hasErrors ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <span className="text-xs font-semibold text-foreground">
            {hasErrors ? "Validation issues found" : "Balance verified"}
          </span>
          {v.rowErrors.length > 0 && (
            <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-700 dark:text-amber-400">
              {v.rowErrors.length} error{v.rowErrors.length !== 1 && "s"}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {v.openingBalance !== undefined && v.closingBalance !== undefined && (
            <span className="hidden text-[10px] text-muted-foreground sm:inline">
              {formatAmount(v.openingBalance)} → {formatAmount(v.closingBalance)} {currency}
            </span>
          )}
          {open ? <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />}
        </div>
      </button>

      {open && (
        <div className="space-y-3 border-t border-current/10 px-3 py-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Rows" value={String(rows.length)} />
            <Stat label="Opening" value={`${formatAmount(v.openingBalance)} ${currency}`} />
            <Stat label="Closing" value={`${formatAmount(v.closingBalance)} ${currency}`} />
            <Stat
              label="Status"
              value={hasErrors ? "Issues" : "OK"}
              tone={hasErrors ? "warning" : "success"}
            />
          </div>

          {v.rowErrors.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                <XCircle className="h-3 w-3" /> Row errors
              </p>
              <div className="max-h-40 space-y-1 overflow-y-auto">
                {v.rowErrors.map((err, i) => {
                  const rowIdx = rows.findIndex((r) => r.id === err.rowId);
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        if (rowIdx >= 0) selectRow(err.rowId);
                      }}
                      className="flex w-full items-start gap-2 rounded-md bg-card px-2 py-1.5 text-left text-[11px] transition-colors hover:bg-amber-500/10"
                    >
                      <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold text-amber-700 dark:text-amber-400">
                        Row {rowIdx + 1}
                      </span>
                      <span className="min-w-0 flex-1 text-foreground">{err.reason}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {statement.warnings.length > 0 && (
            <div className="space-y-1">
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                <Info className="h-3 w-3" /> Warnings
              </p>
              <ul className="space-y-0.5 text-[11px] text-muted-foreground">
                {statement.warnings.map((w, i) => (
                  <li key={i} className="flex items-start gap-1">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-current" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({
  label, value, tone,
}: {
  label: string; value: string; tone?: "success" | "warning";
}) {
  return (
    <div className="rounded-lg bg-card/70 px-2 py-1.5">
      <p className="text-[9px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn(
        "mt-0.5 truncate text-xs font-bold tabular-nums",
        tone === "success" && "text-emerald-700 dark:text-emerald-400",
        tone === "warning" && "text-amber-700 dark:text-amber-400",
        !tone && "text-foreground"
      )}>
        {value}
      </p>
    </div>
  );
}