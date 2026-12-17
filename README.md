# Books scraper (learning project)

> **Learning project, not client work.** I built it to practise a typical "collect public data into CSV/JSON" job: Node.js + TypeScript + Playwright, tests, and a scheduled GitHub Actions run.

## What it does
- Collects book listings (title, price, currency, rating, stock status, UPC, URL) from [books.toscrape.com](https://books.toscrape.com/), a sandbox site made for scraping practice.
- Follows pagination, opens each book page for the UPC, and writes `output/books.json` and `output/books.csv`.
- Polite by design: checks `robots.txt` first, sends an honest User-Agent, waits 1 s between requests (configurable), page limit by default.

## Run it
```bash
npm install
npx playwright install chromium
npm run scrape -- --max-pages 3 --delay 1000 --out output
```
Options: `--base-url`, `--max-pages`, `--delay` (ms), `--out`.

## Tests
```bash
npm test          # 8 tests: parsers, CSV escaping, robots.txt rules, full crawl
npm run typecheck
```
The crawl tests run against a small local fake store that mimics the real site's HTML, so they are fast and do not hit anyone's server. I checked the tests catch bugs: breaking the price parser makes 2 of them fail.

## Automation
`.github/workflows/scrape.yml` runs typecheck + tests on every push/PR, and a live 3-page scrape on pushes to `main`, manual runs and weekly (Mondays). The dataset is uploaded as a workflow artifact (kept 30 days).

## Layout
`src/parse.ts` (parsers, CSV), `src/robots.ts` (robots.txt), `src/scrape.ts` (Playwright crawl), `src/cli.ts` (CLI), `tests/` (unit + local fake store).

## Honest limits
- Only the practice site; no login, no anti-bot handling, no proxies.
- Selectors are tied to this site's markup; a redesign would need a selector update (the tests show where).
