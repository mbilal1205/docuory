const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  january: 0, february: 1, march: 2, april: 3, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

function buildDate(year: number, month1: number, day: number): Date | null {
  if (month1 < 1 || month1 > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month1 - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month1 - 1 || d.getDate() !== day) return null;
  return d;
}

export function parseDate(input: string): Date | null {
  const s = input.trim().replace(/\s+/g, " ");
  if (!s) return null;

  // ISO: YYYY-MM-DD
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return buildDate(+m[1], +m[2], +m[3]);

  // DD/MM/YYYY or MM/DD/YYYY
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (m) {
    let a = +m[1], b = +m[2], y = +m[3];
    if (y < 100) y += 2000;
    if (a > 12) return buildDate(y, b, a);
    if (b > 12) return buildDate(y, a, b);
    return buildDate(y, b, a); // DMY default (PK/UK standard)
  }

  // DD Mon YYYY  or  DD-Mon-YY
  m = s.match(/^(\d{1,2})[\s\-]([a-zA-Z]{3,9})[\s\-,]+(\d{2,4})$/);
  if (m) {
    const day = +m[1];
    const mon = MONTHS[m[2].toLowerCase()];
    let y = +m[3];
    if (y < 100) y += 2000;
    if (mon !== undefined) return buildDate(y, mon + 1, day);
  }

  // Mon DD, YYYY  or  Mon-DD-YYYY
  m = s.match(/^([a-zA-Z]{3,9})[\s\-](\d{1,2}),?[\s\-](\d{2,4})$/);
  if (m) {
    const mon = MONTHS[m[1].toLowerCase()];
    const day = +m[2];
    let y = +m[3];
    if (y < 100) y += 2000;
    if (mon !== undefined) return buildDate(y, mon + 1, day);
  }

  // DDMMMYY compact: 01Jan26
  m = s.match(/^(\d{1,2})([a-zA-Z]{3})(\d{2,4})$/);
  if (m) {
    const day = +m[1];
    const mon = MONTHS[m[2].toLowerCase()];
    let y = +m[3];
    if (y < 100) y += 2000;
    if (mon !== undefined) return buildDate(y, mon + 1, day);
  }

  return null;
}

export function formatDateISO(d: Date | null): string {
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}