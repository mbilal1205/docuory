"use client";

import { useState } from "react";
import { Info, ChevronDown, SlidersHorizontal } from "lucide-react";
import type { SettingField } from "./types";
import { useConvert } from "./context";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function SettingsPanel({ fields }: { fields: SettingField[] }) {
  const { settings, status } = useConvert();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const disabled = status === "converting";

  if (fields.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-muted">
          <Info className="h-5 w-5 text-muted-foreground" />
        </div>
        <p className="text-xs text-muted-foreground">
          This tool uses smart defaults — just hit convert.
        </p>
      </div>
    );
  }

  const visible = fields.filter((f) => !f.visibleWhen || f.visibleWhen(settings));
  const basic = visible.filter((f) => !f.advanced);
  const advanced = visible.filter((f) => f.advanced);

  return (
    <div className="space-y-4">
      {Object.entries(groupBy(basic)).map(([name, items]) => (
        <SettingsGroup key={name} title={name} items={items} disabled={disabled} />
      ))}

      {advanced.length > 0 && (
        <Collapsible open={showAdvanced} onOpenChange={setShowAdvanced}>
          {/* ✅ Base UI CollapsibleTrigger renders a native <button> directly */}
          <CollapsibleTrigger
            type="button"
            className={cn(
              "group flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 py-2.5 text-xs font-semibold transition-all hover:border-primary/40 hover:bg-primary/5 hover:text-primary",
              showAdvanced
                ? "border-primary/40 bg-primary/5 text-primary"
                : "text-muted-foreground"
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{showAdvanced ? "Hide advanced" : "Advanced options"}</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[10px] font-bold group-hover:bg-primary/10">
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

function SettingsGroup({
  title,
  items,
  disabled,
}: {
  title: string;
  items: SettingField[];
  disabled: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      {title !== "General" && (
        <div className="border-b border-border bg-muted/30 px-3.5 py-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {title}
          </p>
        </div>
      )}
      <div className="space-y-3.5 p-3.5">
        {items.map((f) => (
          <Field key={f.key} field={f} disabled={disabled} />
        ))}
      </div>
    </div>
  );
}

function Field({ field, disabled }: { field: SettingField; disabled: boolean }) {
  const { settings, updateSetting } = useConvert();
  const value = settings[field.key];
  const set = (v: unknown) => updateSetting(field.key, v);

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
            set(next);
          }}
          disabled={disabled}
        />
        {field.hint && (
          <p className="text-[10px] leading-relaxed text-muted-foreground">{field.hint}</p>
        )}
      </div>
    );
  }

  if (field.kind === "select") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <Select
          value={String(value ?? field.default ?? "")}
          onValueChange={set}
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

  if (field.kind === "toggle") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/30 px-3 py-2.5 transition-colors hover:bg-muted/50">
        <div className="min-w-0 flex-1">
          <Label className="cursor-pointer text-xs font-medium text-foreground">
            {field.label}
          </Label>
          {field.hint && (
            <p className="mt-0.5 text-[10px] text-muted-foreground">{field.hint}</p>
          )}
        </div>
        <Switch checked={!!value} onCheckedChange={set} disabled={disabled} />
      </div>
    );
  }

  if (field.kind === "range") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <Input
          value={String(value ?? "")}
          onChange={(e) => set(e.target.value)}
          placeholder={field.placeholder}
          disabled={disabled}
          className="h-9 font-mono text-sm"
        />
      </div>
    );
  }

  if (field.kind === "color") {
    return (
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-foreground">{field.label}</Label>
        <div className="flex items-center gap-2">
          <div className="relative h-9 w-12 shrink-0 overflow-hidden rounded-md border border-input shadow-sm">
            <input
              type="color"
              value={String(value || "#ffffff")}
              onChange={(e) => set(e.target.value)}
              disabled={disabled}
              className="absolute inset-0 h-full w-full cursor-pointer border-0 bg-transparent p-0"
            />
          </div>
          <Input
            value={String(value ?? "")}
            onChange={(e) => set(e.target.value)}
            placeholder="#ffffff"
            disabled={disabled}
            className="h-9 font-mono text-xs"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-foreground">{field.label}</Label>
      {field.multiline ? (
        <Textarea
          value={String(value ?? "")}
          onChange={(e) => set(e.target.value)}
          placeholder={field.placeholder}
          disabled={disabled}
          rows={3}
          className="text-sm"
        />
      ) : (
        <Input
          value={String(value ?? "")}
          onChange={(e) => set(e.target.value)}
          placeholder={field.placeholder}
          disabled={disabled}
          className="h-9 text-sm"
        />
      )}
    </div>
  );
}
