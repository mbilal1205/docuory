const HISTORY_KEY = "docuory.extract.history.v1";
const MAX_ENTRIES = 50;

export type HistoryEntry = {
  id: string;
  fileName: string;
  pageCount: number;
  rowCount: number;
  bankName: string | null;
  currency: string | null;
  validationPassed: boolean;
  rowErrorCount: number;
  timestamp: number;
};

function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `hist_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function safeGet(): HistoryEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as HistoryEntry[];
  } catch {
    return [];
  }
}

function safeSet(list: HistoryEntry[]): boolean {
  if (!isBrowser()) return false;
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    if (e instanceof DOMException && e.name === "QuotaExceededError") {
      // Trim to half and retry
      try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, Math.floor(MAX_ENTRIES / 2))));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

export function addHistoryEntry(input: {
  fileName: string;
  pageCount: number;
  rowCount: number;
  bankName: string | null;
  currency: string | null;
  validationPassed: boolean;
  rowErrorCount: number;
}): HistoryEntry {
  const entry: HistoryEntry = {
    id: genId(),
    fileName: input.fileName,
    pageCount: input.pageCount,
    rowCount: input.rowCount,
    bankName: input.bankName,
    currency: input.currency,
    validationPassed: input.validationPassed,
    rowErrorCount: input.rowErrorCount,
    timestamp: Date.now(),
  };

  const list = safeGet();
  list.unshift(entry);
  const trimmed = list.slice(0, MAX_ENTRIES);
  safeSet(trimmed);
  return entry;
}

export function listHistory(): HistoryEntry[] {
  return safeGet().sort((a, b) => b.timestamp - a.timestamp);
}

export function deleteHistoryEntry(id: string): boolean {
  const list = safeGet().filter((e) => e.id !== id);
  return safeSet(list);
}

export function clearHistory(): boolean {
  return safeSet([]);
}

export function getHistoryEntry(id: string): HistoryEntry | null {
  return safeGet().find((e) => e.id === id) ?? null;
}