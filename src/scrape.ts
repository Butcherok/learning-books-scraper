import { chromium, type Page } from "playwright";
import { isAllowed } from "./robots.js";
import { parseAvailability, parsePrice, parseRating } from "./parse.js";
import type { Book } from "./types.js";

export interface Options {
  baseUrl: string;
  maxPages: number;
  delayMs: number;
  userAgent: string;
  log?: (msg: string) => void;
}

export const DEFAULTS = {
  baseUrl: "https://books.toscrape.com/",
  maxPages: 3,
  delayMs: 1000,
  userAgent: "learning-books-scraper/1.0 (educational project)",
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function scrapeListing(page: Page, url: string): Promise<{ items: Omit<Book, "upc">[]; next: string | null }> {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  const items = await page.$$eval("article.product_pod", (cards) =>
    cards.map((c) => ({
      title: c.querySelector("h3 a")?.getAttribute("title") ?? "",
      href: (c.querySelector("h3 a") as HTMLAnchorElement | null)?.href ?? "",
      price: c.querySelector(".price_color")?.textContent?.trim() ?? "",
      ratingClass: c.querySelector("p.star-rating")?.className ?? "",
      avail: c.querySelector(".availability")?.textContent?.trim() ?? "",
    })),
  );
  const next = await page.$eval("li.next a", (a) => (a as HTMLAnchorElement).href).catch(() => null);
  return {
    items: items.map((i) => ({
      title: i.title,
      ...parsePrice(i.price),
      rating: parseRating(i.ratingClass),
      inStock: parseAvailability(i.avail),
      url: i.href,
    })),
    next,
  };
}

async function scrapeUpc(page: Page, url: string): Promise<string> {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  return (await page.locator("table.table-striped tr:has(th:text('UPC')) td").first().textContent())?.trim() ?? "";
}

export async function scrape(opts: Options): Promise<Book[]> {
  const log = opts.log ?? (() => {});
  const base = new URL(opts.baseUrl);
  // Respect robots.txt before touching anything else.
  const res = await fetch(new URL("/robots.txt", base), { headers: { "user-agent": opts.userAgent } });
  const robots = res.ok ? await res.text() : "";
  if (!isAllowed(robots, base.pathname)) throw new Error(`robots.txt disallows ${base.pathname}`);

  const executablePath = process.env.CHROMIUM_PATH || undefined;
  const browser = await chromium.launch({ executablePath, args: process.env.CI_NO_SANDBOX ? ["--no-sandbox"] : [] });
  try {
    const ctx = await browser.newContext({ userAgent: opts.userAgent });
    const page = await ctx.newPage();
    const books: Book[] = [];
    let url: string | null = base.href;
    for (let n = 1; url && n <= opts.maxPages; n++) {
      log(`page ${n}: ${url}`);
      const { items, next } = await scrapeListing(page, url);
      for (const it of items) {
        await sleep(opts.delayMs);
        books.push({ ...it, upc: await scrapeUpc(page, it.url) });
      }
      url = next;
      await sleep(opts.delayMs);
    }
    return books;
  } finally {
    await browser.close();
  }
}
