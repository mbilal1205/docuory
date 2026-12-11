"use client";

import { useState } from "react";
import {
  Building2, Check, Pencil, Save, FileSpreadsheet, AlertCircle,
  ChevronRight, Globe, Coins, Columns3, Loader2, Wand2 // 👈 Wand2 icon add kiya button ke liye
} from "lucide-react";
import { useExtract } from "../context";
import { ColumnDrawer } from "../ui/column-drawer";
import { saveTemplate, findMatchingTemplate } from "../storage/templates";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function ConfirmStage() {
  const {
    file, statement, reprocessWithColumns, confirmColumns, appliedTemplate,
    setStage, error, applyTemplate // 👈 YAHAN add kiya applyTemplate ko
  } = useExtract();
  
  const [showDrawer, setShowDrawer] = useState(false);
  const [saving, setSaving] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [showSaveInput, setShowSaveInput] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  if (!statement || !file) return null;

  const matchedTemplate = !appliedTemplate && statement.bankSignature
    ? findMatchingTemplate(statement.bankSignature.id)
    : null;

  const handleEditColumns = async (newColumns: Parameters<typeof reprocessWithColumns>[0]) => {
    setShowDrawer(false);
    await reprocessWithColumns(newColumns);
  };

  const handleSaveTemplate = () => {
    if (!templateName.trim()) return;
    saveTemplate({
      name: templateName.trim(),
      bankId: statement.bankSignature?.id,
      columns: statement.detectedColumns,
    });
    setSaving(false);
    setShowSaveInput(false);
    setSavedMsg(`Template "${templateName}" saved`);
    setTimeout(() => setSavedMsg(null), 3000);
  };

  return (
    <main className="flex min-h-0 flex-1 overflow-y-auto bg-muted/20 p-4 sm:p-6">
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
            <Check className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Extraction successful</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verify the detected structure before reviewing data
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Bank detection card */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">
                    {statement.bankSignature?.name ?? "Unknown bank"}
                  </p>
                  {statement.bankSignature ? (
                    <Badge variant="outline" className="text-[9px] border-emerald-500/30 bg-emerald-500/10 text-emerald-700">
                      Auto-detected
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[9px] border-amber-500/30 bg-amber-500/10 text-amber-700">
                      Manual layout
                    </Badge>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  {statement.bankSignature?.country && (
                    <span className="flex items-center gap-1">
                      <Globe className="h-3 w-3" />
                      {statement.bankSignature.country}
                    </span>
                  )}
                  {statement.metadata.currency && (
                    <span className="flex items-center gap-1">
                      <Coins className="h-3 w-3" />
                      {statement.metadata.currency}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <FileSpreadsheet className="h-3 w-3" />
                    {statement.pageCount} page{statement.pageCount !== 1 && "s"}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Columns detected */}
        <Card>
          <CardContent className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Columns3 className="h-4 w-4 text-emerald-600" />
                <p className="text-sm font-semibold text-foreground">
                  {statement.detectedColumns.length} column{statement.detectedColumns.length !== 1 && "s"} detected
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDrawer(true)}
                className="h-7 gap-1 text-xs"
              >
                <Pencil className="h-3 w-3" /> Edit
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {statement.detectedColumns.map((col) => (
                <div
                  key={col.key}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1"
                >
                  <span className="text-[11px] font-medium text-foreground">{col.label}</span>
                  <span className="rounded-full bg-background px-1.5 py-0.5 text-[9px] font-bold text-muted-foreground">
                    {statement.columnTypes[col.key] ?? "text"}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2.5 text-[10px] text-muted-foreground">
              {statement.rows.length} transaction row{statement.rows.length !== 1 && "s"} extracted across {statement.pageCount} page{statement.pageCount !== 1 && "s"}.
            </p>
          </CardContent>
        </Card>

        {/* Suggested template (FIXED) */}
        {matchedTemplate && !appliedTemplate && (
          <Card className="border-emerald-500/30 bg-emerald-500/5">
            <CardContent className="p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">💡 You have a saved template</p>
                  <p className="text-[11px] text-muted-foreground">
                    "{matchedTemplate.name}" · used {matchedTemplate.usageCount}×
                  </p>
                </div>
                {/* 🔥 YAHAN FIX KIYA HAI 🔥 */}
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => applyTemplate(matchedTemplate)}
                  className="h-8 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Apply
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Warnings */}
        {statement.warnings.length > 0 && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <ul className="space-y-0.5 text-xs">
                {statement.warnings.map((w, i) => (
                  <li key={i}>• {w}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        {/* Save as template */}
        {!showSaveInput && !appliedTemplate && (
          <Button
            variant="outline"
            onClick={() => {
              setShowSaveInput(true);
              setTemplateName(statement.bankSignature?.name ?? "My template");
            }}
            className="w-full gap-2 border-dashed"
          >
            <Save className="h-4 w-4" /> Save as template for future use
          </Button>
        )}

        {showSaveInput && (
          <Card>
            <CardContent className="space-y-2 p-3">
              <div>
                <p className="mb-1 text-xs font-medium text-foreground">Template name</p>
                <Input
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="e.g. HBL Statement 2026"
                  className="h-9 text-sm"
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleSaveTemplate}
                  disabled={!templateName.trim()}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                >
                  Save template
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowSaveInput(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {savedMsg && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-400">
            ✓ {savedMsg}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-2 pt-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => setStage("upload")}
            className="sm:flex-1"
          >
            Choose another file
          </Button>
          <Button
            onClick={confirmColumns}
            className="gap-2 bg-emerald-600 hover:bg-emerald-700 sm:flex-1"
            size="lg"
          >
            Looks correct, continue
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {showDrawer && file && (
        <ColumnDrawer
          file={file}
          initialColumns={statement.detectedColumns}
          onSave={handleEditColumns}
          onClose={() => setShowDrawer(false)}
        />
      )}
    </main>
  );
}