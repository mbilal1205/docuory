"use client";

import { useState, useCallback } from "react";
import {
  UploadCloud, Loader2, CheckCircle2, Download, X, RotateCcw,
  Zap, ShieldCheck, FileText, Files,
  Info, AlertTriangle, XCircle,
} from "lucide-react";
import { SECURITY_TOOLS } from "@/components/security-studio/tools-registry";
import type {
  SettingField, ConvertResult, ProgressFn, RedactionMap,
} from "@/components/security-studio/types";
import { defaultSettingsFor } from "@/components/security-studio/types";
import { RedactionPicker } from "@/components/security-studio/redaction-picker";
import { PasswordInput } from "@/components/security-studio/password-input";
import { formatBytes } from "@/components/security-studio/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function SecurityToolRunner({ toolId }: { toolId: string }) {
  const tool = SECURITY_TOOLS.find((t) => t.id === toolId);
  const [files, setFiles] = useState<File[]>([]);
  const [settings, setSettings] = useState<Record<string, any>>(() =>
    tool ? defaultSettingsFor(tool) : {}
  );
  const [status, setStatus] = useState<"idle" | "converting" | "done" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const isBatch = !!tool && tool.id.includes("batch");
  const primary = files[0];

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const incoming = Array.from(e.dataTransfer.files);
    if (incoming.length) {
      setFiles(isBatch ? incoming : incoming.slice(0, 1));
      setResult(null);
      setError(null);
      setStatus("idle");
    }
  }, [isBatch]);

  const updateSetting = (key: string, value: any) =>
    setSettings((s) => ({ ...s, [key]: value }));

  const setRedactionAreas = (areas: RedactionMap) =>
    setSettings((s) => ({ ...s, redactionAreas: areas }));

  const run = async () => {
    if (!tool || !files.length) return;
    setStatus("converting");
    setProgress(0);
    setProgressMsg("Starting…");
    setError(null);
    setResult(null);
    const onProg: ProgressFn = (p, msg) => {
      setProgress(p);
      setProgressMsg(msg);
    };
    try {
      const settingsWithFiles = isBatch ? { ...settings, files } : settings;
      const r = await tool.convert(primary, settingsWithFiles, onProg);
      setResult(r);
      setStatus("done");
      setProgress(100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Processing failed.");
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
    setFiles([]);
    setResult(null);
    setError(null);
    setStatus("idle");
    setProgress(0);
    setProgressMsg("");
  };

  if (!tool) {
    return (
      <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive">
        Tool &quot;{toolId}&quot; not found.
      </div>
    );
  }

  /* ─── SUCCESS ─── */
  if (status === "done" && result) {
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
          <h3 className="text-lg font-bold text-foreground">Complete</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{result.filename}</span>
            <br />
            <span className="text-xs">{formatBytes(result.blob.size)}</span>
          </p>
        </div>
        <Button
          onClick={download}
          size="lg"
          className="w-full gap-2 bg-success text-success-foreground hover:bg-success/90"
        >
          <Download className="h-4 w-4" /> Download
        </Button>
        <Button onClick={reset} variant="outline" size="lg" className="w-full gap-2">
          <RotateCcw className="h-4 w-4" /> Process another file
        </Button>
      </div>
    );
  }

  /* ─── NO FILE ─── */
  if (!files.length) {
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
          accept=".pdf"
          multiple={isBatch}
          onChange={(e) => {
            if (e.target.files) {
              const arr = Array.from(e.target.files);
              setFiles(isBatch ? arr : arr.slice(0, 1));
              e.target.value = "";
            }
          }}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label="Upload PDF"
        />
        <div className={cn(
          "mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all",
          dragging
            ? "scale-110 bg-primary/15 text-primary"
            : "bg-gradient-to-br from-red-500/15 to-orange-500/10 text-red-500"
        )}>
          <UploadCloud className="h-8 w-8" />
        </div>
        <p className="text-base font-semibold text-foreground">
          {dragging ? "Drop it here" : isBatch ? "Upload PDFs" : "Upload your PDF"}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Drag & drop or click to browse
        </p>
        <div className="mt-4 flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-[11px] font-medium text-success">
          <ShieldCheck className="h-3 w-3" /> 100% in your browser
        </div>
      </div>
    );
  }

  /* ─── FILE PRESENT ─── */
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {files.map((f, i) => (
          <div
            key={`${f.name}-${i}`}
            className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-2.5"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10 text-red-600">
              <FileText className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">{f.name}</p>
              <p className="text-[11px] text-muted-foreground">{formatBytes(f.size)}</p>
            </div>
            <button
              onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
              disabled={status === "converting"}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
              aria-label="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
        {isBatch && (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 py-2 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-primary">
            <Files className="h-3.5 w-3.5" /> Add more files
            <input
              type="file"
              accept=".pdf"
              multiple
              onChange={(e) => {
                if (e.target.files) {
                  setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
                }
                e.target.value = "";
              }}
              className="sr-only"
            />
          </label>
        )}
      </div>

      {tool.settings.length > 0 && (
        <div className="space-y-3 rounded-xl border border-border bg-card p-3.5">
          {tool.settings
            .filter((f) => !f.visibleWhen || f.visibleWhen(settings))
            .map((f) => (
              <InlineField
                key={f.key}
                field={f}
                value={settings[f.key]}
                onChange={(v) => (f.kind === "areas" ? setRedactionAreas(v) : updateSetting(f.key, v))}
                disabled={status === "converting"}
                files={files}
                allSettings={settings}
              />
            ))}
        </div>
      )}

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

      {error && status === "error" && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        onClick={run}
        disabled={status === "converting"}
        size="lg"
        className="w-full gap-2 shadow-md"
      >
        {status === "converting" ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" /> Processing…
          </>
        ) : (
          <>
            <Zap className="h-5 w-5" /> {tool.name}
          </>
        )}
      </Button>
    </div>
  );
}

/* ═══════════ Inline field renderer (all field types) ═══════════ */

function InlineField({
  field, value, onChange, disabled, files, allSettings,
}: {
  field: SettingField;
  value: any;
  onChange: (v: any) => void;
  disabled: boolean;
  files: File[];
  allSettings: Record<string, any>;
}) {
  /* NOTICE */
  if (field.kind === "notice") {
    const tone = field.tone ?? "info";
    const colors = {
      info: "border-info/25 bg-info/5 text-info",
      warning: "border-warning/25 bg-warning/5 text-warning",
      danger: "border-destructive/25 bg-destructive/5 text-destructive",
      success: "border-success/25 bg-success/5 text-success",
    };
    const Icons = { info: Info, warning: AlertTriangle, danger: XCircle, success: ShieldCheck };
    const Icon = Icons[tone];
    return (
      <div
        className={cn(
          "flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] leading-relaxed",
          colors[tone]
        )}
      >
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{field.text}</span>
      </div>
    );
  }

  /* RADIO */
  if (field.kind === "radio") {
    const cols = field.columns ?? 2;
    return (
      <div>
        <Label className="mb-1 block text-xs font-medium">{field.label}</Label>
        <div
          className={cn(
            "grid gap-1.5",
            cols === 1 && "grid-cols-1",
            cols === 2 && "grid-cols-2",
            cols === 3 && "grid-cols-3"
          )}
        >
          {field.options.map((o) => {
            const active = String(value ?? field.default) === o.value;
            return (
              <button
                key={o.value}
                type="button"
                onClick={() => onChange(o.value)}
                disabled={disabled}
                className={cn(
                  "flex flex-col items-start rounded-lg border-2 px-2 py-1.5 text-left transition-all disabled:opacity-40",
                  active ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
                )}
              >
                <span className={cn("text-[11px] font-semibold", active ? "text-primary" : "text-foreground")}>
                  {o.label}
                </span>
                {o.description && (
                  <span className="text-[9px] text-muted-foreground">{o.description}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* PASSWORD */
  if (field.kind === "password") {
    const confirmValue = field.confirmField ? allSettings[field.confirmField] : undefined;
    return (
      <div>
        <Label className="mb-1 block text-xs font-medium">{field.label}</Label>
        <PasswordInput
          value={value ?? ""}
          onChange={onChange}
          placeholder={field.placeholder}
          disabled={disabled}
          showStrength={field.showStrength !== false}
          generateButton={field.generateButton !== false}
          confirmMatch={field.confirmField ? confirmValue : undefined}
        />
        {field.hint && <p className="mt-1 text-[10px] text-muted-foreground">{field.hint}</p>}
      </div>
    );
  }

  /* AREAS */
  if (field.kind === "areas") {
    const areas = (value as RedactionMap) || {};
    const total = Object.values(areas).reduce((s, a) => s + a.length, 0);
    return (
      <AreasField
        field={field}
        areas={areas}
        total={total}
        onChange={onChange}
        disabled={disabled}
        files={files}
      />
    );
  }

  /* SLIDER */
  if (field.kind === "slider") {
    const num = Number(value ?? field.default);
    return (
      <div>
        <div className="mb-1 flex items-center justify-between">
          <Label className="text-xs font-medium">{field.label}</Label>
          <span className="text-xs font-bold text-primary">
            {num}
            {field.unit ?? ""}
          </span>
        </div>
        <Slider
  value={[num]}
  min={field.min}
  max={field.max}
  step={field.step}
  onValueChange={(val) => onChange(Array.isArray(val) ? val[0] : val)}
  disabled={disabled}
/>

        {field.hint && <p className="mt-1 text-[10px] text-muted-foreground">{field.hint}</p>}
      </div>
    );
  }

  /* SELECT */
  if (field.kind === "select") {
    return (
      <div>
        <Label className="mb-1 block text-xs font-medium">{field.label}</Label>
        <Select
          value={String(value ?? field.default)}
          onValueChange={onChange}
          disabled={disabled}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {field.options.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  /* TOGGLE */
  if (field.kind === "toggle") {
    return (
      <div className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2">
        <div className="min-w-0 flex-1">
          <Label className="text-xs font-medium">{field.label}</Label>
          {field.hint && <p className="text-[10px] text-muted-foreground">{field.hint}</p>}
        </div>
        <Switch checked={!!value} onCheckedChange={onChange} disabled={disabled} />
      </div>
    );
  }

  /* RANGE */
  if (field.kind === "range") {
    return (
      <div>
        <Label className="mb-1 block text-xs font-medium">{field.label}</Label>
        <Input
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
          disabled={disabled}
          className="h-9 font-mono text-sm"
        />
      </div>
    );
  }

  /* COLOR */
  if (field.kind === "color") {
    return (
      <div>
        <Label className="mb-1 block text-xs font-medium">{field.label}</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={value || "#ffffff"}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="h-9 w-12 cursor-pointer rounded border border-input"
          />
          <Input
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="h-9 font-mono text-xs"
          />
        </div>
      </div>
    );
  }

  /* TEXT (fallback) */
  return (
    <div>
      <Label className="mb-1 block text-xs font-medium">{field.label}</Label>
      <Input
        type={field.key.toLowerCase().includes("password") ? "password" : "text"}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={"placeholder" in field ? field.placeholder : undefined}
        disabled={disabled}
        className="h-9 text-sm"
      />
      {field.hint && <p className="mt-1 text-[10px] text-muted-foreground">{field.hint}</p>}
    </div>
  );
}

function AreasField({
  field, areas, total, onChange, disabled, files,
}: {
  field: SettingField;
  areas: RedactionMap;
  total: number;
  onChange: (v: RedactionMap) => void;
  disabled: boolean;
  files: File[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div>
        <div className="mb-1 flex items-center justify-between">
          <Label className="text-xs font-medium">{field.label}</Label>
          {total > 0 && (
            <Badge
              variant="outline"
              className="border-red-500/30 bg-red-500/10 text-[10px] text-red-600"
            >
              {total} box{total !== 1 && "es"}
            </Badge>
          )}
        </div>
        <Button
          onClick={() => setOpen(true)}
          disabled={disabled || !files.length}
          variant="outline"
          className="w-full gap-2 border-dashed"
        >
          {total > 0 ? "Edit redactions" : "Draw redactions"}
        </Button>
      </div>
      {open && files.length > 0 && (
        <RedactionPicker
          file={files[0]}
          initialAreas={areas}
          onSave={(a) => {
            onChange(a);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}