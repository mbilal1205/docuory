"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { ConvertResult, ProgressFn, ToolDef } from "./types";
import { defaultSettingsFor } from "./types";
import { detectKind } from "./utils";

type Status = "idle" | "converting" | "done" | "error";

type Ctx = {
  file: File | null;
  kind: ReturnType<typeof detectKind>;
  tool: ToolDef | null;
  settings: Record<string, any>;
  status: Status;
  progress: number;
  progressMsg: string;
  result: ConvertResult | null;
  error: string | null;
  setFile: (f: File | null) => void;
  pickTool: (t: ToolDef) => void;
  updateSetting: (key: string, value: any) => void;
  runConvert: () => Promise<void>;
  reset: () => void;
  downloadResult: () => void;
};

const Ctx = createContext<Ctx | null>(null);

export function ConvertProvider({ children }: { children: ReactNode }) {
  const [file, setFileState] = useState<File | null>(null);
  const [kind, setKind] = useState<ReturnType<typeof detectKind>>(null);
  const [tool, setTool] = useState<ToolDef | null>(null);
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const setFile = useCallback((f: File | null) => {
    if (!f) {
      setFileState(null); setKind(null); return;
    }
    const k = detectKind(f);
    if (!k) { setError("Unsupported file type. Try PDF, image, text, or data files."); return; }
    setError(null);
    setFileState(f);
    setKind(k);
    // auto-reset tool if current tool doesn't accept new file
    setTool((cur) => {
      if (!cur) return null;
      if (cur.inputKind !== k && cur.inputKind !== "any") {
        setSettings({});
        return null;
      }
      return cur;
    });
  }, []);

  const pickTool = useCallback((t: ToolDef) => {
    setTool(t);
    setSettings(defaultSettingsFor(t));
    setStatus("idle");
    setResult(null);
    setError(null);
    setProgress(0);
    setProgressMsg("");
  }, []);

  const updateSetting = useCallback((key: string, value: any) => {
    setSettings((s) => ({ ...s, [key]: value }));
  }, []);

  const runConvert = useCallback(async () => {
    if (!file || !tool) return;
    if (tool.status === "soon") {
      setError("This conversion is coming soon. Please try another tool.");
      return;
    }
    setStatus("converting");
    setProgress(0);
    setProgressMsg("Starting…");
    setError(null);
    setResult(null);
    const onProgress: ProgressFn = (p, msg) => { setProgress(p); setProgressMsg(msg); };
    try {
      const r = await tool.convert(file, settings, onProgress);
      setResult(r);
      setStatus("done");
      setProgress(100);
      setProgressMsg("Done");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Conversion failed.");
      setStatus("error");
    }
  }, [file, tool, settings]);

  const reset = useCallback(() => {
    setFileState(null);
    setKind(null);
    setTool(null);
    setSettings({});
    setStatus("idle");
    setProgress(0);
    setProgressMsg("");
    setResult(null);
    setError(null);
  }, []);

  const downloadResult = useCallback(() => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = result.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }, [result]);

  const value = useMemo<Ctx>(() => ({
    file, kind, tool, settings, status, progress, progressMsg, result, error,
    setFile, pickTool, updateSetting, runConvert, reset, downloadResult,
  }), [file, kind, tool, settings, status, progress, progressMsg, result, error, setFile, pickTool, updateSetting, runConvert, reset, downloadResult]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useConvert() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useConvert must be used within ConvertProvider");
  return c;
}