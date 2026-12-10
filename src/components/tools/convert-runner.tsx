"use client";

import { useState, useCallback } from "react";
import {
  UploadCloud, Loader2, CheckCircle2, Download, X, RotateCcw,
  Zap, ShieldCheck, Sparkles, ChevronDown, SlidersHorizontal,
} from "lucide-react";
import { TOOLS as CONVERT_TOOLS } from "@/components/convert-studio/tools-registry";
import type { SettingField, ConvertResult, ProgressFn } from "@/components/convert-studio/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function formatBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}

function defaultsFor(fields: SettingField[]): Record<string, any> {
  const out: Record<string, any> = {};
  for (const f of fields) out[f.key] = f.default;
  return out;
}

export function ConvertRunner({ toolId }: { toolId: string }) {
  const tool = CONVERT_TOOLS.find((t) => t.id === toolId);

  const [file, setFile] = useState<File | null>(null);
  const [settings, setSettings] = useState<Record<string, any>>(() =>
    tool ? defaultsFor(tool.settings) : {}
  );
  const [status, setStatus] = useState<"idle" | "converting" | "done" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) {
      setFile(f);
      setResult(null);
      setError(null);
      setStatus("idle");
    }
  }, []);

  const onPick = (f: File) => {
    setFile(f);
    setResult(null);
    setError(null);
    setStatus("idle");
  };

  const updateSetting = (key: string, value: any) => {
    setSettings((s) => ({ ...s, [key]: value }));
  };

  const run = async () => {
    if (!tool || !file) return;
    setStatus("converting");
    setProgress(0);
    setProgressMsg("Starting…");
    setError(null);
    setResult(null);
    const onProgress: ProgressFn = (p, msg) => {
      setProgress(p);
      setProgressMsg(msg);
    };
    try {
      const r = await tool.convert(file, settings, onProgress);
      setResult(r);
      setStatus("done");
      setProgress(100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed.");
      setStatus("error");
    }
  };

  const download = () => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const reset = () => {
    setFile(null);
    setResult(null);
    setError(null);
    setStatus("idle");
    setProgress(0);
    setProgressMsg("");
  };

  if (!tool) {
    return (
      <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive">
        Converter "{toolId}" not found.
      </div>
    );
  }

  /* ───────── SUCCESS STATE ───────── */
  if (status === "done" && result) {
    const origSize = file?.size ?? 0;
    const newSize = result.blob.size;
    const diff = newSize - origSize;
    const diffPct = origSize > 0 ? (diff / origSize) * 100 : 0;
    return (
      <div className="space-y-5">
        <div className="flex flex-col items-center py-4 text-center">
          <div className="relative mb-4 flex h-16 w-16 items-center justify-center">
            <div className="absolute inset-0 animate-ping rounded-full bg-success/25" />
            <div className="absolute inset-0 rounded-full bg-success/15" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-success/15 text-success">
              <CheckCircle2 className="h-8 w-8" />
            </div>
          </div>
          <h3 className="text-lg font-bold text-foreground">Conversion complete</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{result.filename}</span>
            <br />
            <span className="text-xs">
              {formatBytes(newSize)}
              {diffPct !== 0 && (
                <>{" · "}{diff < 0 ? "↓" : "↑"}{Math.abs(diffPct).toFixed(1)}%</>
              )}
            </span>
          </p>
        </div>

        <Button
          onClick={download}
          size="lg"
          className="w-full gap-2 bg-success text-success-foreground shadow-md hover:bg-success/90"
        >
          <Download className="h-4 w-4" />
          Download {tool.outputExt.toUpperCase()}
        </Button>
        <Button onClick={reset} variant="outline" size="lg" className="w-full gap-2">
          <RotateCcw className="h-4 w-4" /> Convert another file
        </Button>
      </div>
    );
  }

  /* ───────── NO FILE — DROPZONE ───────── */
  if (!file) {
    return (
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "group relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all",
          dragging
            ? "scale-[1.02] border-primary bg-primary/5"
            : "border-border bg-muted/20 hover:border-primary/50 hover:bg-muted/40"
        )}
      >
        <input
          type="file"
          onChange={(e) => { if (e.target.files?.[0]) onPick(e.target.files[0]); e.target.value = ""; }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label="Upload file"
        />
        <div
          className={cn(
            "mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all",
            dragging
              ? "scale-110 bg-primary/15 text-primary"
              : "bg-gradient-to-br from-brand-soft-blue to-accent text-brand-blue"
          )}
        >
          <UploadCloud className="h-8 w-8" />
        </div>
        <p className="text-base font-semibold text-foreground">
          {dragging ? "Drop it here" : "Upload your file"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Drag & drop or click to browse
        </p>
        <div className="mt-4 flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-[11px] font-medium text-success">
          <ShieldCheck className="h-3 w-3" />
          100% in your browser
        </div>
        {error && (
          <Alert variant="destructive" className="mt-4 text-left">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>
    );
  }

  /* ───────── FILE PRESENT — CONFIG ───────── */
  return (
    <div className="space-y-4">
      {/* File card */}
      <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/30 p-2.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
          <p className="text-[11px] text-muted-foreground">{formatBytes(file.size)}</p>
        </div>
        <button
          onClick={reset}
          disabled={status === "converting"}
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
          aria-label="Remove file"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Settings */}
      {tool.settings.length > 0 && (
        <SettingsFields
          fields={tool.settings}
          values={settings}
          onChange={updateSetting}
          disabled={status === "converting"}
          showAdvanced={showAdvanced}
          onToggleAdvanced={() => setShowAdvanced((v) => !v)}
        />
      )}

      {/* Progress */}
      {status === "converting" && (
        <div className="space-y-2 rounded-xl border border-primary/20 bg-primary/5 p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-primary" />
              <span className="truncate">{progressMsg || "Processing…"}</span>
            </span>
            <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
              {Math.round(progress)}%
            </span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
      )}

      {/* Error */}
      {error && status === "error" && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* CTA */}
      <Button
        onClick={run}
        disabled={status === "converting"}
        size="lg"
        className="w-full gap-2 shadow-md"
      >
        {status === "converting" ? (
          <><Loader2 className="h-5 w-5 animate-spin" /> Converting…</>
        ) : (
          <><Zap className="h-5 w-5" /> Convert to {tool.outputExt.toUpperCase()}</>
        )}
      </Button>
    </div>
  );
}

/* ───────── Standalone settings renderer ───────── */
function SettingsFields({
  fields, values, onChange, disabled, showAdvanced, onToggleAdvanced,
}: {
  fields: SettingField[];
  values: Record<string, any>;
  onChange: (key: string, value: any) => void;
  disabled: boolean;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
}) {
  const visible = fields.filter((f) => !f.visibleWhen || f.visibleWhen(values));
  const basic = visible.filter((f) => !f.advanced);
  const advanced = visible.filter((f) => f.advanced);

  return (
    <div className="space-y-3">
      {basic.length > 0 && (
        <div className="space-y-3 rounded-xl border border-border bg-card p-3.5">
          {basic.map((f) => (
            <Field key={f.key} field={f} value={values[f.key]} onChange={(v) => onChange(f.key, v)} disabled={disabled} />
          ))}
        </div>
      )}
      {advanced.length > 0 && (
        <>
          <button
            type="button"
            onClick={onToggleAdvanced}
            className={cn(
              "flex w-full items-center justify-center gap-2 rounded-xl border border-dashed py-2 text-xs font-semibold transition-all",
              showAdvanced
                ? "border-primary/40 bg-primary/5 text-primary"
                : "border-border bg-muted/20 text-muted-foreground hover:border-primary/40 hover:text-primary"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showAdvanced ? "Hide" : "Advanced"} ({advanced.length})
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", showAdvanced && "rotate-180")} />
          </button>
          {showAdvanced && (
            <div className="space-y-3 rounded-xl border border-border bg-card p-3.5">
              {advanced.map((f) => (
                <Field key={f.key} field={f} value={values[f.key]} onChange={(v) => onChange(f.key, v)} disabled={disabled} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Field({
  field, value, onChange, disabled,
}: {
  field: SettingField;
  value: any;
  onChange: (v: any) => void;
  disabled: boolean;
}) {
  if (field.kind === "slider") {
    const num = Number(value ?? field.default);
    return (
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <Label className="text-xs font-medium text-foreground">{field.label}</Label>
      <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-bold tabular-nums text-primary">
        {num}
        {field.unit ?? ""}
      </span>
    </div>
    <Slider
      value={[num]}
      min={field.min}
      max={field.max}
      step={field.step}
      onValueChange={(val) => {
        const next = Array.isArray(val) ? val[0] : val;
        onChange(next);
      }}
      disabled={disabled}
    />
    {field.hint && (
      <p className="text-[10px] text-muted-foreground">{field.hint}</p>
    )}
  </div>
);

  }
  if (field.kind === "select") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <Select value={String(value ?? field.default)} onValueChange={onChange} disabled={disabled}>
          <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            {field.options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    );
  }
  if (field.kind === "toggle") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/30 px-3 py-2">
        <div className="min-w-0 flex-1">
          <Label className="text-xs font-medium text-foreground">{field.label}</Label>
          {field.hint && <p className="text-[10px] text-muted-foreground">{field.hint}</p>}
        </div>
        <Switch checked={!!value} onCheckedChange={onChange} disabled={disabled} />
      </div>
    );
  }
  if (field.kind === "range") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <Input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} disabled={disabled} className="h-9 font-mono text-sm" />
      </div>
    );
  }
  if (field.kind === "color") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <div className="flex items-center gap-2">
          <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md border border-input">
            <input type="color" value={value || "#ffffff"} onChange={(e) => onChange(e.target.value)} disabled={disabled} className="absolute inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0" />
          </div>
          <Input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder="#ffffff" disabled={disabled} className="h-9 font-mono text-xs" />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-foreground">{field.label}</Label>
      {field.multiline ? (
        <Textarea value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} disabled={disabled} rows={3} className="text-sm" />
      ) : (
        <Input value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder} disabled={disabled} className="h-9 text-sm" />
      )}
    </div>
  );
}