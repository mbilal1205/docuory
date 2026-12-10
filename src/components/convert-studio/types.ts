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
  | { kind: "text"; placeholder?: string; default: string; multiline?: boolean }
  | { kind: "range"; default: string; placeholder: string }
  | { kind: "color"; default: string }
);

export type InputKind = "pdf" | "image" | "text" | "data" | "document" | "any";
export type ToolStatus = "ready" | "beta" | "soon";

export type CategoryId =
  | "pdf-to"
  | "to-pdf"
  | "img-to-img"
  | "data"
  | "pdf-util"
  | "extract";

export type ConvertResult = { blob: Blob; filename: string };
export type ProgressFn = (pct: number, msg: string) => void;

export type ToolDef = {
  id: string;
  name: string;
  description: string;
  category: CategoryId;
  inputKind: InputKind;
  outputExt: string;
  status: ToolStatus;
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
  for (const f of tool.settings) out[f.key] = f.default;
  return out;
}