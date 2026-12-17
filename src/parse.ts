import type { Book } from "./types.js";

const RATINGS: Record<string, number> = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5 };

export function parsePrice(raw: string): { price: number; currency: string } {
  const m = raw.replace(/\s/g, "").match(/^([^\d.,-]+)?(\d+(?:[.,]\d+)?)$/);
  if (!m) throw new Error(`Cannot parse price: "${raw}"`);
  return { currency: m[1] ?? "", price: Number(m[2].replace(",", "."))  };
}

export function parseRating(className: string): number {
  const word = className.split(/\s+/).find((c) => c in RATINGS);
  if (!word) throw new Error(`Cannot parse rating from class: "${className}"`);
  return RATINGS[word];
}

export function parseAvailability(raw: string): boolean {
  return /in stock/i.test(raw);
}

export function csvEscape(value: string | number | boolean): string {
  const s = String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(books: Book[]): string {
  const cols: (keyof Book)[] = ["title", "price", "currency", "rating", "inStock", "upc", "url"];
  const lines = [cols.join(",")];
  for (const b of books) lines.push(cols.map((c) => csvEscape(b[c])).join(","));
  return lines.join("\n") + "\n";
}
