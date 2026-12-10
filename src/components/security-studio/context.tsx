"use client";

import {
  createContext, useCallback, useContext, useMemo, useState, type ReactNode,
} from "react";
import type { ConvertResult, ProgressFn, ToolDef, RedactionMap } from "./types";
import { defaultSettingsFor } from "./types";

type Status = "idle" | "converting" | "done" | "error";

type Ctx = {
  files: File[];
  tool: ToolDef | null;
  settings: Record<string, any>;
  status: Status;
  progress: number;
  progressMsg: string;
  result: ConvertResult | null;
  error: string | null;
  isBatch: boolean;
  setFiles: (files: File[]) => void;
  addFiles: (files: File[]) => void;
  removeFile: (index: number) => void;
  pickTool: (t: ToolDef) => void;
  updateSetting: (key: string, value: any) => void;
  setRedactionAreas: (areas: RedactionMap) => void;
  runConvert: () => Promise<void>;
  reset: () => void;
};

const Ctx = createContext<Ctx | null>(null);

export function SecurityProvider({ children }: { children: ReactNode }) {
  const [files, setFilesState] = useState<File[]>([]);
  const [tool, setTool] = useState<ToolDef | null>(null);
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isBatch = !!tool && tool.id.includes("batch");

  const setFiles = useCallback((newFiles: File[]) => {
    setFilesState(newFiles);
    setResult(null);
    setError(null);
    setStatus("idle");
  }, []);

  const addFiles = useCallback((newFiles: File[]) => {
    setFilesState((prev) => {
      if (!isBatch) return newFiles.slice(0, 1);
      const existing = new Set(prev.map((f) => `${f.name}|${f.size}`));
      const fresh = newFiles.filter((f) => !existing.has(`${f.name}|${f.size}`));
      return [...prev, ...fresh];
    });
    setResult(null);
    setError(null);
    setStatus("idle");
  }, [isBatch]);

  const removeFile = useCallback((index: number) => {
    setFilesState((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const pickTool = useCallback((t: ToolDef) => {
    setTool(t);
    setSettings(defaultSettingsFor(t));
    setStatus("idle");
    setResult(null);
    setError(null);
    setProgress(0);
    setProgressMsg("");
    // Non-batch tools: keep only first file
    if (!t.id.includes("batch")) {
      setFilesState((prev) => prev.slice(0, 1));
    }
  }, []);

  const updateSetting = useCallback((key: string, value: any) => {
    setSettings((s) => ({ ...s, [key]: value }));
  }, []);

  const setRedactionAreas = useCallback((areas: RedactionMap) => {
    setSettings((s) => ({ ...s, redactionAreas: areas }));
  }, []);

  const runConvert = useCallback(async () => {
    if (!files.length || !tool) return;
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
      const primary = files[0];
      const settingsWithFiles = isBatch
        ? { ...settings, files }
        : settings;
      const r = await tool.convert(primary, settingsWithFiles, onProgress);
      setResult(r);
      setStatus("done");
      setProgress(100);
      setProgressMsg("Done");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Conversion failed.");
      setStatus("error");
    }
  }, [files, tool, settings, isBatch]);

  const reset = useCallback(() => {
    setFilesState([]);
    setTool(null);
    setSettings({});
    setStatus("idle");
    setProgress(0);
    setProgressMsg("");
    setResult(null);
    setError(null);
  }, []);

  const value = useMemo<Ctx>(() => ({
    files, tool, settings, status, progress, progressMsg, result, error, isBatch,
    setFiles, addFiles, removeFile, pickTool, updateSetting, setRedactionAreas,
    runConvert, reset,
  }), [
    files, tool, settings, status, progress, progressMsg, result, error, isBatch,
    setFiles, addFiles, removeFile, pickTool, updateSetting, setRedactionAreas,
    runConvert, reset,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSecurity() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSecurity must be used within SecurityProvider");
  return c;
}