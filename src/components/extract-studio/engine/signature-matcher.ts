import type { BankSignature } from "../types";

export const BANK_SIGNATURES: BankSignature[] = [
  // ── Pakistan ──
  {
    id: "hbl", name: "HBL Pakistan", country: "PK",
    headerPatterns: ["date", "description", "debit", "credit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY", "DD-MM-YYYY"],
    amountFormat: "comma_dot", currency: "PKR",
  },
  {
    id: "meezan", name: "Meezan Bank", country: "PK",
    headerPatterns: ["date", "transaction details", "withdrawal", "deposit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY", "DD-MM-YYYY"],
    amountFormat: "comma_dot", currency: "PKR",
  },
  {
    id: "ubl", name: "UBL", country: "PK",
    headerPatterns: ["date", "description", "debit", "credit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY"],
    amountFormat: "comma_dot", currency: "PKR",
  },
  {
    id: "mcb", name: "MCB Bank", country: "PK",
    headerPatterns: ["date", "particulars", "debit", "credit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY"],
    amountFormat: "comma_dot", currency: "PKR",
  },
  {
    id: "allied", name: "Allied Bank", country: "PK",
    headerPatterns: ["date", "transaction details", "debit", "credit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY"],
    amountFormat: "comma_dot", currency: "PKR",
  },
  {
    id: "alfalah", name: "Bank Alfalah", country: "PK",
    headerPatterns: ["date", "description", "debit", "credit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY"],
    amountFormat: "comma_dot", currency: "PKR",
  },
  // ── US ──
  {
    id: "chase", name: "Chase", country: "US",
    headerPatterns: ["date", "description", "amount", "balance"],
    expectedColumns: ["date", "description", "amount", "balance"],
    dateFormats: ["MM/DD/YYYY"],
    amountFormat: "comma_dot", currency: "USD",
  },
  {
    id: "wells-fargo", name: "Wells Fargo", country: "US",
    headerPatterns: ["date", "description", "amount", "balance"],
    expectedColumns: ["date", "description", "amount", "balance"],
    dateFormats: ["MM/DD/YYYY"],
    amountFormat: "comma_dot", currency: "USD",
  },
  {
    id: "bofa", name: "Bank of America", country: "US",
    headerPatterns: ["date", "description", "amount", "balance"],
    expectedColumns: ["date", "description", "amount", "balance"],
    dateFormats: ["MM/DD/YYYY"],
    amountFormat: "comma_dot", currency: "USD",
  },
  // ── UK ──
  {
    id: "barclays", name: "Barclays", country: "UK",
    headerPatterns: ["date", "description", "amount", "balance"],
    expectedColumns: ["date", "description", "amount", "balance"],
    dateFormats: ["DD/MM/YYYY"],
    amountFormat: "comma_dot", currency: "GBP",
  },
  {
    id: "hsbc", name: "HSBC", country: "UK",
    headerPatterns: ["date", "description", "amount", "balance"],
    expectedColumns: ["date", "description", "amount", "balance"],
    dateFormats: ["DD/MM/YYYY", "DD MMM YYYY"],
    amountFormat: "comma_dot", currency: "GBP",
  },
  // ── India ──
  {
    id: "icici", name: "ICICI Bank", country: "IN",
    headerPatterns: ["date", "description", "withdrawal", "deposit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY", "DD-MM-YYYY"],
    amountFormat: "comma_dot", currency: "INR",
  },
  {
    id: "hdfc", name: "HDFC Bank", country: "IN",
    headerPatterns: ["date", "narration", "withdrawal", "deposit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY", "DD/MM/YY"],
    amountFormat: "comma_dot", currency: "INR",
  },
  // ── UAE ──
  {
    id: "emirates-nbd", name: "Emirates NBD", country: "AE",
    headerPatterns: ["date", "description", "debit", "credit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY"],
    amountFormat: "comma_dot", currency: "AED",
  },
  // ── Global ──
  {
    id: "standard-chartered", name: "Standard Chartered", country: "INTL",
    headerPatterns: ["date", "description", "debit", "credit", "balance"],
    expectedColumns: ["date", "description", "debit", "credit", "balance"],
    dateFormats: ["DD/MM/YYYY"],
    amountFormat: "comma_dot", currency: "USD",
  },
];

export function matchSignature(fullText: string): BankSignature | null {
  const lower = fullText.toLowerCase();
  let best: { sig: BankSignature; score: number } | null = null;
  for (const sig of BANK_SIGNATURES) {
    let hits = 0;
    for (const pattern of sig.headerPatterns) {
      if (lower.includes(pattern.toLowerCase())) hits++;
    }
    const score = hits / sig.headerPatterns.length;
    if (score >= 0.6 && (!best || score > best.score)) {
      best = { sig, score };
    }
  }
  return best?.sig ?? null;
}