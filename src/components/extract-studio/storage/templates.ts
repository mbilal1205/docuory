import type { Template, DetectedColumn } from "../types";

const TEMPLATES_KEY = "docuory.extract.templates.v1";

function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function safeGet(): Template[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(TEMPLATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Template[];
  } catch {
    return [];
  }
}

function safeSet(templates: Template[]): boolean {
  if (!isBrowser()) return false;
  try {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
    return true;
  } catch (e) {
    if (e instanceof DOMException && e.name === "QuotaExceededError") {
      console.warn("[extract-studio] localStorage quota exceeded — cannot save template");
    }
    return false;
  }
}

export function listTemplates(): Template[] {
  return safeGet().sort((a, b) => b.updatedAt - a.updatedAt);
}

export function getTemplate(id: string): Template | null {
  return safeGet().find((t) => t.id === id) ?? null;
}

export function saveTemplate(input: {
  name: string;
  bankId?: string;
  columns: DetectedColumn[];
}): Template {
  const now = Date.now();
  const existing = safeGet();
  const template: Template = {
    id: genId(),
    name: input.name.trim() || "Untitled Template",
    bankId: input.bankId,
    columns: input.columns.map((c) => ({ ...c })),
    createdAt: now,
    updatedAt: now,
    usageCount: 0,
  };
  existing.push(template);
  safeSet(existing);
  return template;
}

export function updateTemplate(
  id: string,
  updates: Partial<Pick<Template, "name" | "columns">>
): Template | null {
  const list = safeGet();
  const idx = list.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  list[idx] = {
    ...list[idx],
    ...updates,
    updatedAt: Date.now(),
  };
  safeSet(list);
  return list[idx];
}

export function deleteTemplate(id: string): boolean {
  const list = safeGet().filter((t) => t.id !== id);
  return safeSet(list);
}

export function clearAllTemplates(): boolean {
  return safeSet([]);
}

export function findMatchingTemplate(bankId: string | undefined): Template | null {
  if (!bankId) return null;
  const matches = safeGet()
    .filter((t) => t.bankId === bankId)
    .sort((a, b) => b.usageCount - a.usageCount);
  return matches[0] ?? null;
}

export function incrementTemplateUsage(id: string): void {
  const list = safeGet();
  const idx = list.findIndex((t) => t.id === id);
  if (idx === -1) return;
  list[idx].usageCount += 1;
  list[idx].updatedAt = Date.now();
  safeSet(list);
}

export function exportTemplatesJson(): Blob {
  const data = safeGet();
  const json = JSON.stringify(
    { schemaVersion: "1.0", exportedAt: new Date().toISOString(), templates: data },
    null,
    2
  );
  return new Blob([json], { type: "application/json;charset=utf-8" });
}

export function importTemplatesJson(jsonText: string): { imported: number; error?: string } {
  try {
    const parsed = JSON.parse(jsonText);
    const incoming = parsed.templates;
    if (!Array.isArray(incoming)) return { imported: 0, error: "Invalid format" };

    const existing = safeGet();
    const existingIds = new Set(existing.map((t) => t.id));
    const existingNames = new Set(existing.map((t) => t.name.toLowerCase()));

    let imported = 0;
    for (const t of incoming) {
      if (!t || typeof t.name !== "string" || !Array.isArray(t.columns)) continue;
      const cleanId = t.id && !existingIds.has(t.id) ? t.id : genId();
      let cleanName = t.name.trim() || "Imported";
      while (existingNames.has(cleanName.toLowerCase())) {
        cleanName = `${cleanName} (imported)`;
      }
      existingNames.add(cleanName.toLowerCase());
      existingIds.add(cleanId);

      existing.push({
        id: cleanId,
        name: cleanName,
        bankId: typeof t.bankId === "string" ? t.bankId : undefined,
        columns: t.columns.map((c: DetectedColumn) => ({
          key: String(c.key ?? "col"),
          label: String(c.label ?? "Column"),
          xStart: Number(c.xStart ?? 0),
          xEnd: Number(c.xEnd ?? 100),
          confidence: Number(c.confidence ?? 0.5),
        })),
        createdAt: typeof t.createdAt === "number" ? t.createdAt : Date.now(),
        updatedAt: Date.now(),
        usageCount: 0,
      });
      imported++;
    }
    safeSet(existing);
    return { imported };
  } catch {
    return { imported: 0, error: "Invalid JSON" };
  }
}