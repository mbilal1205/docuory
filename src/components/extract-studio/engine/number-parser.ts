export function parseNumber(input: string): number | null {
  let s = input.trim();
  if (!s) return null;

  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1).trim();
  }
  if (/^-/.test(s)) {
    negative = true;
    s = s.slice(1).trim();
  }

  s = s.replace(/\b(dr|cr)\b\.?/gi, "").trim();
  s = s.replace(/[₹$€£¥₨﷼]/g, "");
  s = s.replace(/\b(PKR|USD|EUR|GBP|SAR|AED|INR)\b/gi, "").trim();
  s = s.replace(/(?:^|\s)(?:Rs\.?|USD|INR)(?:\s|$)/gi, " ").trim();
  if (!s) return null;
  if (!/\d/.test(s)) return null;

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");
  const hasSpace = /\s/.test(s);

  if (hasComma && hasDot) {
    const lastComma = s.lastIndexOf(",");
    const lastDot = s.lastIndexOf(".");
    if (lastDot > lastComma) {
      s = s.replace(/,/g, "");
    } else {
      s = s.replace(/\./g, "").replace(/,/g, ".");
    }
  } else if (hasComma) {
    const parts = s.split(",");
    if (parts.length === 2 && parts[1].length === 2) {
      s = parts[0].replace(/,/g, "") + "." + parts[1];
    } else {
      s = s.replace(/,/g, "");
    }
  } else if (hasSpace && !hasDot) {
    s = s.replace(/\s/g, "");
  }

  // Strip any remaining non-numeric except . and -
  s = s.replace(/[^\d.\-]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = parseFloat(s);
  if (isNaN(n)) return null;
  return negative ? -Math.abs(n) : n;
}

export function looksLikeAmount(input: string): boolean {
  const s = input.trim();
  if (!s) return false;
  if (parseDateFallback(s)) return false;
  return parseNumber(s) !== null;
}

function parseDateFallback(s: string): boolean {
  return /^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}$/.test(s);
}