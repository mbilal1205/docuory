const CURRENCY_PATTERNS: Array<[string, RegExp]> = [
  ["PKR", /\b(pkr|rupees?|rs\.?)\b/i],
  ["USD", /\b(usd|us\$)\b/i],
  ["EUR", /\b(eur|€)\b/i],
  ["GBP", /\b(gbp|£)\b/i],
  ["SAR", /\b(sar|riyal|﷼)\b/i],
  ["AED", /\b(aed|dirham)\b/i],
  ["INR", /\b(inr|₹)\b/i],
];

export function detectCurrency(text: string): string | null {
  for (const [code, pattern] of CURRENCY_PATTERNS) {
    if (pattern.test(text)) return code;
  }
  return null;
}