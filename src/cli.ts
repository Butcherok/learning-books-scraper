import { mkdir, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { DEFAULTS, scrape } from "./scrape.js";
import { toCsv } from "./parse.js";

const { values } = parseArgs({
  options: {
    "base-url": { type: "string", default: DEFAULTS.baseUrl },
    "max-pages": { type: "string", default: String(DEFAULTS.maxPages) },
    delay: { type: "string", default: String(DEFAULTS.delayMs) },
    out: { type: "string", default: "output" },
  },
});

const books = await scrape({
  baseUrl: values["base-url"]!,
  maxPages: Number(values["max-pages"]),
  delayMs: Number(values.delay),
  userAgent: DEFAULTS.userAgent,
  log: (m) => console.log(m),
});
const out = values.out!;
await mkdir(out, { recursive: true });
await writeFile(`${out}/books.json`, JSON.stringify(books, null, 2) + "\n");
await writeFile(`${out}/books.csv`, toCsv(books));
console.log(`Saved ${books.length} books to ${out}/books.json and ${out}/books.csv`);
