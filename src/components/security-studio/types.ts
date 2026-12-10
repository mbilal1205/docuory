import type { LucideIcon } from "lucide-react";

type FieldBase = {
  key: string;
  label: string;
  group?: string;
  advanced?: boolean;
  visibleWhen?: (settings: Record<string, any>) => boolean;
};

export type SettingField = FieldBase & (
  | { kind: "slider"; min: number; max: number; step: number; unit?: string; default: number; hint?: string }
  | { kind: "select"; options: { value: string; label: string }[]; default: string }
  | { kind: "toggle"; default: boolean; hint?: string }
  | { kind: "text"; placeholder?: string; default: string; multiline?: boolean; hint?: string }
  | { kind: "range"; default: string; placeholder: string }
  | { kind: "color"; default: string }
  | { kind: "areas"; default: Record<number, Array<{ x: number; y: number; w: number; h: number }>>; hint?: string }
  | {
      kind: "password";
      default: string;
      placeholder?: string;
      hint?: string;
      showStrength?: boolean;
      generateButton?: boolean;
      confirmField?: string; // key of the confirm field to match
    }
  | {
      kind: "radio";
      options: { value: string; label: string; description?: string }[];
      default: string;
      columns?: 1 | 2 | 3;
    }
  | {
      kind: "notice";
      tone?: "info" | "warning" | "danger" | "success";
      text: string;
    }
);

export type CategoryId = "encryption" | "redaction";

export type ConvertResult = { blob: Blob; filename: string };
export type ProgressFn = (pct: number, msg: string) => void;

export type RedactionRect = { x: number; y: number; w: number; h: number };
export type RedactionMap = Record<number, RedactionRect[]>;

export type ToolDef = {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  outputExt: string;
  status: "ready" | "beta";
  icon: LucideIcon;
  settings: SettingField[];
  convert: (
    file: File,
    settings: Record<string, any>,
    onProgress?: ProgressFn
  ) => Promise<ConvertResult>;
};

export function defaultSettingsFor(tool: ToolDef): Record<string, any> {
  const out: Record<string, any> = {};
  for (const f of tool.settings) {
    if (f.kind === "notice") continue; // no state
    out[f.key] = f.default;
  }
  return out;
}