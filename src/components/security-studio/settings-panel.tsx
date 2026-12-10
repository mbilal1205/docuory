"use client";

import { useState } from "react";
import {
  Info, ChevronDown, SlidersHorizontal, PencilRuler, ShieldAlert,
  AlertTriangle, ShieldCheck, XCircle, Lightbulb,
} from "lucide-react";
import type { SettingField, RedactionMap } from "./types";
import { useSecurity } from "./context";
import { RedactionPicker } from "./redaction-picker";
import { PasswordInput } from "./password-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Collapsible, CollapsibleContent, CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function SecuritySettingsPanel({ fields }: { fields: SettingField[] }) {
  const { settings, status } = useSecurity();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const disabled = status === "converting";

  const visible = fields.filter((f) => !f.visibleWhen || f.visibleWhen(settings));
  const basic = visible.filter((f) => !f.advanced);
  const advanced = visible.filter((f) => f.advanced);

  if (visible.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
        <Info className="mx-auto mb-2 h-5 w-5 text-muted-foreground" />
        <p className="text-xs text-muted-foreground">No settings — click Convert to proceed.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {Object.entries(groupBy(basic)).map(([name, items]) => (
        <SettingsGroup key={name} title={name} items={items} disabled={disabled} />
      ))}
      {advanced.length > 0 && (
        <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
          <CollapsibleTrigger
  type="button"
  className={cn(
    "group flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 py-2.5 text-xs font-semibold transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary",
    showAdvanced ? "border-primary/40 bg-primary/5 text-primary" : "text-muted-foreground"
  )}
>
  <SlidersHorizontal className="h-3.5 w-3.5" />
  <span>{showAdvanced ? "Hide advanced" : "Advanced options"}</span>
  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[10px] font-bold">
    {advanced.length}
  </span>
  <ChevronDown
    className={cn(
      "h-3.5 w-3.5 transition-transform",
      showAdvanced && "rotate-180"
    )}
  />
</CollapsibleTrigger>

          <CollapsibleContent className="mt-3 space-y-4">
            {Object.entries(groupBy(advanced)).map(([name, items]) => (
              <SettingsGroup key={name} title={name} items={items} disabled={disabled} />
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}

function groupBy(fields: SettingField[]): Record<string, SettingField[]> {
  const groups: Record<string, SettingField[]> = {};
  for (const f of fields) {
    const g = f.group ?? "General";
    if (!groups[g]) groups[g] = [];
    groups[g].push(f);
  }
  return groups;
}

function SettingsGroup({ title, items, disabled }: { title: string; items: SettingField[]; disabled: boolean }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {title !== "General" && (
        <div className="border-b border-border bg-muted/30 px-3.5 py-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
        </div>
      )}
      <div className="space-y-3.5 p-3.5">
        {items.map((f, i) => <Field key={`${f.key}-${i}`} field={f} disabled={disabled} />)}
      </div>
    </div>
  );
}

export function Field({ field, disabled }: { field: SettingField; disabled: boolean }) {
  const { settings, updateSetting, files, setRedactionAreas } = useSecurity();
  const [pickerOpen, setPickerOpen] = useState(false);
  const value = settings[field.key];
  const set = (v: any) => updateSetting(field.key, v);

  /* ─── NOTICE ─── */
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
      <div className={cn("flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] leading-relaxed", colors[tone])}>
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>{field.text}</span>
      </div>
    );
  }

  /* ─── RADIO cards ─── */
  if (field.kind === "radio") {
    const cols = field.columns ?? 2;
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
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
                onClick={() => set(o.value)}
                disabled={disabled}
                className={cn(
                  "flex flex-col items-start rounded-lg border-2 px-2.5 py-2 text-left transition-all disabled:opacity-40",
                  active
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/40 hover:bg-muted/40"
                )}
              >
                <span className={cn("text-xs font-semibold", active ? "text-primary" : "text-foreground")}>
                  {o.label}
                </span>
                {o.description && (
                  <span className="mt-0.5 text-[10px] leading-tight text-muted-foreground">{o.description}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ─── PASSWORD ─── */
  if (field.kind === "password") {
    const confirmValue = field.confirmField ? settings[field.confirmField] : undefined;
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <PasswordInput
          value={value ?? ""}
          onChange={set}
          placeholder={field.placeholder}
          disabled={disabled}
          showStrength={field.showStrength !== false}
          generateButton={field.generateButton !== false}
          confirmMatch={field.confirmField ? confirmValue : undefined}
        />
        {field.hint && <p className="text-[10px] text-muted-foreground">{field.hint}</p>}
      </div>
    );
  }

  /* ─── AREAS ─── */
  if (field.kind === "areas") {
    const areas = (value as RedactionMap) || {};
    const totalMarked = Object.values(areas).reduce((s, arr) => s + arr.length, 0);
    const pagesMarked = Object.keys(areas).length;
    return (
      <>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-medium text-foreground">{field.label}</Label>
            {totalMarked > 0 && (
              <Badge variant="outline" className="gap-1 border-red-500/30 bg-red-500/10 text-red-600">
                {totalMarked} box{totalMarked !== 1 && "es"}
              </Badge>
            )}
          </div>
          <Button
            onClick={() => setPickerOpen(true)}
            disabled={disabled || files.length === 0}
            variant="outline"
            className="w-full gap-2 border-dashed"
          >
            <PencilRuler className="h-4 w-4" />
            {totalMarked > 0 ? "Edit redactions" : "Draw redactions"}
          </Button>
          {files.length === 0 && (
            <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <ShieldAlert className="h-3 w-3" /> Upload a PDF first
            </p>
          )}
          {pagesMarked > 0 && (
            <p className="text-[10px] text-muted-foreground">
              Marked on page{pagesMarked !== 1 && "s"}: {Object.keys(areas).sort((a, b) => +a - +b).join(", ")}
            </p>
          )}
          {field.hint && <p className="text-[10px] text-muted-foreground">{field.hint}</p>}
        </div>
        {pickerOpen && files.length > 0 && (
          <RedactionPicker
            file={files[0]}
            initialAreas={areas}
            onSave={(a) => { setRedactionAreas(a); setPickerOpen(false); }}
            onClose={() => setPickerOpen(false)}
          />
        )}
      </>
    );
  }

  /* ─── SLIDER ─── */
  if (field.kind === "slider") {
    const num = Number(value ?? field.default);
    return (
      <div className="space-y-2">
  <div className="flex items-center justify-between">
    <Label className="text-xs font-medium text-foreground">{field.label}</Label>
    <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-bold tabular-nums text-primary">
      {num}{field.unit ?? ""}
    </span>
  </div>
  <Slider
    value={[num]}
    min={field.min}
    max={field.max}
    step={field.step}
    onValueChange={(val) => set(Array.isArray(val) ? val[0] : val)}
    disabled={disabled}
  />
  {field.hint && (
    <p className="text-[10px] text-muted-foreground">{field.hint}</p>
  )}
</div>

    );
  }
  /* ─── SELECT ─── */
  if (field.kind === "select") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <Select value={String(value ?? field.default)} onValueChange={set} disabled={disabled}>
          <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            {field.options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    );
  }
  /* ─── TOGGLE ─── */
  if (field.kind === "toggle") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/30 px-3 py-2.5 transition-colors hover:bg-muted/50">
        <div className="min-w-0 flex-1">
          <Label className="text-xs font-medium text-foreground">{field.label}</Label>
          {field.hint && <p className="mt-0.5 text-[10px] text-muted-foreground">{field.hint}</p>}
        </div>
        <Switch checked={!!value} onCheckedChange={set} disabled={disabled} />
      </div>
    );
  }
  /* ─── RANGE ─── */
  if (field.kind === "range") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <Input value={value ?? ""} onChange={(e) => set(e.target.value)} placeholder={field.placeholder} disabled={disabled} className="h-9 font-mono text-sm" />
      </div>
    );
  }
  /* ─── COLOR ─── */
  if (field.kind === "color") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <div className="flex items-center gap-2">
          <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md border border-input shadow-sm">
            <input type="color" value={value || "#ffffff"} onChange={(e) => set(e.target.value)} disabled={disabled} className="absolute inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0" />
          </div>
          <Input value={value ?? ""} onChange={(e) => set(e.target.value)} placeholder="#ffffff" disabled={disabled} className="h-9 font-mono text-xs" />
        </div>
      </div>
    );
  }
  /* ─── TEXT ─── */
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-foreground">{field.label}</Label>
      {field.multiline ? (
        <Textarea value={value ?? ""} onChange={(e) => set(e.target.value)} placeholder={field.placeholder} disabled={disabled} rows={3} className="text-sm" />
      ) : (
        <Input value={value ?? ""} onChange={(e) => set(e.target.value)} placeholder={field.placeholder} disabled={disabled} className="h-9 text-sm" />
      )}
      {field.hint && <p className="text-[10px] text-muted-foreground">{field.hint}</p>}
    </div>
  );
}