import http from "node:http";
import type { AddressInfo } from "node:net";

/** Tiny fake bookstore that mimics the HTML structure of books.toscrape.com. */
const WORDS = ["One", "Two", "Three", "Four", "Five"];
export const BOOKS = Array.from({ length: 7 }, (_, i) => ({
  id: i + 1,
  title: i === 2 ? 'The "Quoted", Comma Book' : `Test Book ${i + 1}`,
  price: (10 + i * 3.5).toFixed(2),
  rating: WORDS[i % 5],
  stock: i === 4 ? "Out of stock" : "In stock",
  upc: `upc${1000 + i}`,
}));
const PER_PAGE = 3;

const page = (body: string) => `<!doctype html><html><body>${body}</body></html>`;

export function startSite(): Promise<{ url: string; close: () => Promise<void> }> {
  const server = http.createServer((req, res) => {
    const path = new URL(req.url!, "http://x").pathname;
    const send = (code: number, body: string, type = "text/html") => {
      res.writeHead(code, { "content-type": `${type}; charset=utf-8` });
      res.end(body);
    };
    if (path === "/robots.txt") return send(200, "User-agent: *\nDisallow: /private/\n", "text/plain");
    const m = path.match(/^\/(?:catalogue\/)?page-(\d+)\.html$/) ?? (path === "/" ? [path, "1"] : null);
    if (m) {
      const n = Number(m[1]);
      const slice = BOOKS.slice((n - 1) * PER_PAGE, n * PER_PAGE);
      const pages = Math.ceil(BOOKS.length / PER_PAGE);
      const cards = slice
        .map(
          (b) => `<article class="product_pod"><p class="star-rating ${b.rating}"></p>
<h3><a href="/book/${b.id}.html" title="${b.title.replace(/"/g, "&quot;")}">${b.title.slice(0, 12)}...</a></h3>
<p class="price_color">£${b.price}</p><p class="instock availability">${b.stock}</p></article>`,
        )
        .join("");
      return send(200, page(`<ol>${cards}</ol>${n < pages ? `<ul><li class="next"><a href="/page-${n + 1}.html">next</a></li></ul>` : ""}`));
    }
    const d = path.match(/^\/book\/(\d+)\.html$/);
    if (d) {
      const b = BOOKS[Number(d[1]) - 1];
      return b
        ? send(200, page(`<table class="table table-striped"><tr><th>UPC</th><td>${b.upc}</td></tr></table>`))
        : send(404, "nope");
    }
    send(404, "nope");
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () =>
      resolve({
        url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/`,
        close: () => new Promise((r) => server.close(() => r())),
      }),
    ),
  );
}
