import { describe, expect, it } from "vitest";
import { csvEscape, parseAvailability, parsePrice, parseRating, toCsv } from "../src/parse";
import { isAllowed } from "../src/robots";

describe("parsers", () => {
  it("parses prices", () => {
    expect(parsePrice("£51.77")).toEqual({ currency: "£", price: 51.77 });
    expect(parsePrice("12,5 €".replace(" €", ""))).toEqual({ currency: "", price: 12.5 });
    expect(() => parsePrice("free")).toThrow();
  });
  it("parses ratings", () => {
    expect(parseRating("star-rating Three")).toBe(3);
    expect(() => parseRating("star-rating")).toThrow();
  });
  it("parses availability", () => {
    expect(parseAvailability(" In stock ")).toBe(true);
    expect(parseAvailability("Out of stock")).toBe(false);
  });
  it("escapes CSV", () => {
    expect(csvEscape('a "b", c')).toBe('"a ""b"", c"');
    expect(toCsv([{ title: "A,B", price: 1, currency: "£", rating: 2, inStock: true, upc: "u", url: "http://x" }])).toBe(
      'title,price,currency,rating,inStock,upc,url\n"A,B",1,£,2,true,u,http://x\n',
    );
  });
});

describe("robots.txt", () => {
  const txt = "User-agent: *\nDisallow: /private/\nAllow: /private/ok\n";
  it("honours disallow and longer allow", () => {
    expect(isAllowed(txt, "/catalogue/")).toBe(true);
    expect(isAllowed(txt, "/private/x")).toBe(false);
    expect(isAllowed(txt, "/private/ok")).toBe(true);
  });
  it("allows everything when file is empty", () => expect(isAllowed("", "/")).toBe(true));
});
