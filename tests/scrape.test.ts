import { afterAll, beforeAll, expect, it } from "vitest";
import { scrape } from "../src/scrape";
import { BOOKS, startSite } from "./site";

let site: Awaited<ReturnType<typeof startSite>>;
beforeAll(async () => { site = await startSite(); });
afterAll(async () => { await site.close(); });

const opts = (extra = {}) => ({ baseUrl: site.url, maxPages: 10, delayMs: 0, userAgent: "test-bot", ...extra });

it("follows pagination and collects every book with details", { timeout: 60000 }, async () => {
  const books = await scrape(opts());
  expect(books).toHaveLength(BOOKS.length);
  expect(books[2].title).toBe('The "Quoted", Comma Book');
  expect(books[0]).toMatchObject({ price: 10, currency: "£", rating: 1, inStock: true, upc: "upc1000" });
  expect(books[4].inStock).toBe(false);
});

it("respects the max-pages limit", { timeout: 60000 }, async () => {
  const books = await scrape(opts({ maxPages: 1 }));
  expect(books).toHaveLength(3);
});
